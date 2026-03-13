import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import OrderModel, { IOrder } from '../models/Order';
import MenuItemModel from '../models/MenuItem';
import UserModel from '../models/User';
import stripe from '../config/stripe';

// ─── POST /api/orders ──────────────────────────────────────────────────────────
/**
 * Server-side price validation: we look up each item's real price from the DB.
 * The client sends the menuItem IDs and quantities only.
 * This prevents cart-total tampering.
 */
export const createOrder = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { items, deliveryAddress, paymentMethod, specialInstructions, orderCode } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
        return next(new AppError('Order must contain at least one item.', 400));
    }

    if (!orderCode) {
        return next(new AppError('Order code is required.', 400));
    }

    // Build validated items with server-side prices
    const validatedItems = await Promise.all(
        items.map(async (item: { menuItemId: string; quantity: number }) => {
            const menuItem = await MenuItemModel.findById(item.menuItemId);
            if (!menuItem || !menuItem.isAvailable) {
                throw new AppError(`Menu item "${item.menuItemId}" is not available.`, 400);
            }
            return {
                menuItem: menuItem._id,
                name: menuItem.name,
                image: menuItem.image,
                quantity: item.quantity,
                price: menuItem.price,
            };
        }),
    );

    const subTotal = validatedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const tax = parseFloat((subTotal * 0.08).toFixed(2));     // 8% tax
    const deliveryFee = subTotal >= 30 ? 0 : 3.99;             // Free delivery over $30
    const totalAmount = parseFloat((subTotal + tax + deliveryFee).toFixed(2));

    const order = await OrderModel.create({
        user: req.user?._id,
        orderCode,
        items: validatedItems,
        deliveryAddress,
        paymentMethod,
        specialInstructions,
        subTotal,
        tax,
        deliveryFee,
        totalAmount,
        paymentStatus: paymentMethod === 'cash_on_delivery' ? 'pending' : 'pending',
        orderStatus: 'pending',
    });

    // Push to user order_history
    await UserModel.findByIdAndUpdate(req.user?._id, {
        $push: { order_history: order._id },
    });

    res.status(201).json({
        success: true,
        message: 'Order created successfully.',
        data: order,
    });
});

// ─── POST /api/orders/stripe-checkout ─────────────────────────────────────────
export const stripeCheckout = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { items, deliveryAddress, specialInstructions } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
        return next(new AppError('Order must contain at least one item.', 400));
    }

    // Validate & fetch all items from DB
    const validatedItems = await Promise.all(
        items.map(async (item: { menuItemId: string; quantity: number }) => {
            const menuItem = await MenuItemModel.findById(item.menuItemId);
            if (!menuItem || !menuItem.isAvailable)
                throw new AppError(`Menu item "${item.menuItemId}" is not available.`, 400);
            return { menuItem, quantity: item.quantity };
        }),
    );

    const lineItems = validatedItems.map(({ menuItem, quantity }) => ({
        price_data: {
            currency: 'usd',
            product_data: {
                name: menuItem.name,
                images: menuItem.image ? [menuItem.image] : [],
                description: menuItem.description,
            },
            unit_amount: Math.round(menuItem.price * 100), // Stripe uses cents
        },
        quantity,
    }));

    const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: lineItems,
        mode: 'payment',
        success_url: `${process.env.FRONTEND_URL}/order-success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.FRONTEND_URL}/checkout`,
        metadata: {
            userId: req.user?._id.toString() || '',
            items: JSON.stringify(items),
            deliveryAddress: JSON.stringify(deliveryAddress),
            specialInstructions: specialInstructions || '',
        },
    });

    res.status(200).json({
        success: true,
        message: 'Checkout session created successfully.',
        data: { url: session.url },
    });
});

// ─── POST /api/orders/stripe-webhook ──────────────────────────────────────────
export const stripeWebhook = asyncHandler(async (req: Request, res: Response) => {
    const sig = req.headers['stripe-signature'] as string;
    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET!,
        );
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Webhook error';
        res.status(400).send(`Webhook Error: ${message}`);
        return;
    }

    if (event.type === 'checkout.session.completed') {
        const session = event.data.object as import('stripe').Stripe.Checkout.Session;
        const meta = session.metadata!;

        const rawItems: { menuItemId: string; quantity: number }[] = JSON.parse(meta.items);
        const deliveryAddress = JSON.parse(meta.deliveryAddress);

        const validatedItems = await Promise.all(
            rawItems.map(async (item) => {
                const menuItem = await MenuItemModel.findById(item.menuItemId);
                if (!menuItem) throw new Error(`MenuItem ${item.menuItemId} not found`);
                return {
                    menuItem: menuItem._id,
                    name: menuItem.name,
                    image: menuItem.image,
                    quantity: item.quantity,
                    price: menuItem.price,
                };
            }),
        );

        const subTotal = validatedItems.reduce((s, i) => s + i.price * i.quantity, 0);
        const tax = parseFloat((subTotal * 0.08).toFixed(2));
        const deliveryFee = subTotal >= 30 ? 0 : 3.99;
        const totalAmount = parseFloat((subTotal + tax + deliveryFee).toFixed(2));

        const order = await OrderModel.create({
            user: meta.userId,
            items: validatedItems,
            deliveryAddress,
            paymentMethod: 'card',
            paymentStatus: 'completed',
            stripePaymentIntentId: session.payment_intent as string,
            orderStatus: 'pending',
            subTotal,
            tax,
            deliveryFee,
            totalAmount,
            specialInstructions: meta.specialInstructions || '',
        });

        await UserModel.findByIdAndUpdate(meta.userId, {
            $push: { order_history: order._id },
        });
    }

    res.json({ received: true });
});

// ─── GET /api/orders/my-orders ────────────────────────────────────────────────
export const getMyOrders = asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string) || 8);

    const [total, orders] = await Promise.all([
        OrderModel.countDocuments({ user: req.user?._id }),
        OrderModel.find({ user: req.user?._id })
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(),
    ]);

    res.status(200).json({
        success: true,
        message: 'My orders fetched successfully.',
        data: orders,
        total,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
    });
});

// ─── GET /api/orders/:id ──────────────────────────────────────────────────────
export const getOrder = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const order = await OrderModel.findById(req.params.id).populate('user', 'name email');
    if (!order) return next(new AppError('Order not found.', 404));

    // Users can only see their own order; admins can see any
    if (
        order.user.toString() !== req.user?._id.toString() &&
        req.user?.role !== 'admin'
    ) {
        return next(new AppError('You do not have permission to view this order.', 403));
    }

    res.status(200).json({
        success: true,
        message: 'Order fetched successfully.',
        data: order,
    });
});

// ─── GET /api/orders (admin) ──────────────────────────────────────────────────
export const getAllOrders = asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string) || 10);
    const search = (req.query.search as string) || '';

    const query = search
        ? { $or: [{ orderStatus: { $regex: search, $options: 'i' } }] }
        : {};

    const [total, orders] = await Promise.all([
        OrderModel.countDocuments(query),
        OrderModel.find(query)
            .populate('user', 'name email phone')
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(),
    ]);

    res.status(200).json({
        success: true,
        message: 'All orders fetched successfully.',
        data: {
            orders,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
        },
    });
});

// ─── GET /api/orders/:id/status (polling endpoint) ──────────────────────────
/**
 * Returns the current order status for polling from client.
 * This endpoint is public - allows unauthenticated access for order tracking.
 * Queries by orderCode (custom ID like 'ORD-9BAFFFB9') instead of MongoDB _id.
 */
export const getOrderStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    // Query by orderCode (custom order ID) for public tracking
    const order = await OrderModel.findOne({ orderCode: req.params.id })
        .select('orderStatus updatedAt orderCode')
        .lean();
    
    if (!order) return next(new AppError('Order not found.', 404));

    res.status(200).json({
        success: true,
        message: 'Order status fetched successfully.',
        data: {
            orderId: order.orderCode,
            orderStatus: order.orderStatus,
            updatedAt: order.updatedAt,
        },
    });
});

// ─── PATCH /api/orders/:id/status (admin) ─────────────────────────────────────
/**
 * Updates order status. No longer uses Socket.IO.
 * The frontend will poll for status changes using the /status endpoint.
 */
export const updateOrderStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { orderStatus } = req.body;
    const validStatuses = ['pending', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'];

    if (!validStatuses.includes(orderStatus)) {
        return next(new AppError(`Invalid status. Valid values: ${validStatuses.join(', ')}`, 400));
    }

    const order = await OrderModel.findByIdAndUpdate(
        req.params.id,
        { orderStatus },
        { new: true, runValidators: true },
    );
    if (!order) return next(new AppError('Order not found.', 404));

    res.status(200).json({
        success: true,
        message: 'Order status updated successfully.',
        data: order,
    });
});

// ─── GET /api/orders/stats (admin) ────────────────────────────────────────────
export const getOrderStats = asyncHandler(async (_req: Request, res: Response) => {
    const stats = await OrderModel.aggregate([
        {
            $group: {
                _id: {
                    year: { $year: '$createdAt' },
                    month: { $month: '$createdAt' },
                },
                totalRevenue: { $sum: '$totalAmount' },
                totalOrders: { $sum: 1 },
                avgOrderValue: { $avg: '$totalAmount' },
            },
        },
        { $sort: { '_id.year': -1, '_id.month': -1 } },
        { $limit: 12 },
    ]);

    const totalRevenue = await OrderModel.aggregate([
        { $match: { paymentStatus: 'completed' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);

    res.status(200).json({
        success: true,
        message: 'Order stats fetched successfully.',
        data: {
            monthlySales: stats,
            totalRevenue: totalRevenue[0]?.total || 0,
        },
    });
});
