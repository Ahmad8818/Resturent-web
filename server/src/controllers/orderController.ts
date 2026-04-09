import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import OrderModel from '../models/Order';
import OrderService from '../services/orderService';
import IdempotencyModel from '../models/Idempotency';

// ─── POST /api/orders ──────────────────────────────────────────────────────────
export const createOrder = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { 
        items, 
        deliveryAddress, 
        paymentMethod, 
        specialInstructions, 
        orderCode, 
        restaurantId,
        orderType,
        tableNumber,
        customerName,
        phone 
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
        return next(new AppError('Order must contain at least one item.', 400));
    }

    if (!orderCode) {
        return next(new AppError('Order code is required.', 400));
    }

    // 1. Idempotency Extraction
    const idempotencyKey = (req.headers['idempotency-key'] as string) || `order-${orderCode}`;

    // 2. Exact-Match Idempotency Check
    const existingReq = await IdempotencyModel.findOne({ key: idempotencyKey });
    if (existingReq) {
        return res.status(200).json({
            success: true,
            message: 'Order already processed (Idempotency Hit).',
            data: existingReq.responsePayload,
        });
    }

    // 3. Delegate to Service Layer (ACID Transactions + Payment Strategy)
    // For dine-in orders, userId is optional (guest checkout allowed)
    const paymentResponse = await OrderService.createBulletproofOrder({
        userId: req.user?._id?.toString(),  // Undefined for guest dine-in orders
        orderCode,
        items,
        deliveryAddress,
        paymentMethod: paymentMethod as 'COD' | 'STRIPE' | 'BANK',
        orderType: orderType as 'online' | 'dinein' | 'takeaway',
        tableNumber,
        customerName,
        phone,
        specialInstructions,
        receiptBuffer: req.file?.buffer // For Bank Transfer proof
    });

    // 4. Save Idempotency Result
    await IdempotencyModel.create({
        key: idempotencyKey,
        responsePayload: paymentResponse,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    });

    res.status(201).json({
        success: true,
        message: paymentResponse.message || 'Order created successfully.',
        data: paymentResponse,
    });
});

// ─── POST /api/orders/stripe-checkout ─────────────────────────────────────────
// Alias for createOrder to support the frontend's specific Stripe endpoint
export const stripeCheckout = createOrder;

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
    const order = await OrderModel.findById(req.params.id)
        .populate('user', 'name email phone')
        .populate('restaurant', 'name location contactNumber email')
        .populate('items.menuItem');

    if (!order) return next(new AppError('Order not found.', 404));

    // Security: Users can only see their own orders; Admins can see any.
    // Guest dine-in orders (no user) are publicly accessible
    if (
        order.user && 
        order.user._id.toString() !== req.user?._id.toString() &&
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
        ? { $or: [{ orderCode: { $regex: search, $options: 'i' } }] }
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
export const getOrderStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const order = await OrderModel.findOne({ orderCode: req.params.id })
        .select('orderStatus updatedAt orderCode paymentStatus isPaid')
        .lean();

    if (!order) return next(new AppError('Order not found.', 404));

    res.status(200).json({
        success: true,
        message: 'Order status fetched successfully.',
        data: {
            orderId: order.orderCode,
            orderStatus: order.orderStatus,
            paymentStatus: order.paymentStatus,
            isPaid: order.isPaid,
            updatedAt: order.updatedAt,
        },
    });
});

// ─── PATCH /api/orders/:id/status (admin) ─────────────────────────────────────
export const updateOrderStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { orderStatus } = req.body;
    let { restaurantId } = req.body;

    if (!orderStatus) {
        return next(new AppError('Order status is required.', 400));
    }

    // ROBUSTNESS: If restaurantId is missing from the body, fetch the order to find its correct tenant.
    // This resolves the 404 'Access Denied' error in the Admin dashboard.
    if (!restaurantId) {
        const order = await OrderModel.findById(req.params.id);
        if (!order) {
           return next(new AppError('Order not found in DB.', 404));
        }
        restaurantId = order.restaurant.toString();
    }
    
    const updatedOrder = await OrderService.updateOrderStatus(
        req.params.id as string, 
        restaurantId as string, 
        orderStatus
    );

    res.status(200).json({
        success: true,
        message: `Order status updated to '${orderStatus}' successfully.`,
        data: updatedOrder,
    });
});

// ─── PATCH /api/orders/:id/verify-bank (admin) ───────────────────────────────
export const verifyBankTransfer = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { isApproved, restaurantId } = req.body;

    const order = await OrderService.verifyBankTransfer(req.params.id as string, restaurantId as string, isApproved);

    res.status(200).json({
        success: true,
        message: `Bank transfer ${isApproved ? 'approved' : 'rejected'} successfully.`,
        data: order,
    });
});

// ─── POST /api/orders/cleanup-expired (admin/cron) ──────────────────────────
export const cleanupExpiredOrders = asyncHandler(async (req: Request, res: Response) => {
    const count = await OrderService.cancelExpiredOrders();

    res.status(200).json({
        success: true,
        message: `Successfully cancelled ${count} expired orders.`,
        data: { cancelledCount: count },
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
        { $match: { paymentStatus: 'paid' } },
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
