import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import asyncHandler from '../../utils/asyncHandler';
import AppError from '../../utils/AppError';
import { ApiResponse } from '../../utils/ApiResponse';
import socketEvents from '../../websocket/socketEvents';

import OrderModel from './order.model';
import IdempotencyModel from '../../models/Idempotency';
import OrderService from './order.service';
import { OrderRepository } from './order.repository';
import TableModel from '../../models/Table';
import TableBookingModel from '../../models/TableBooking';
// ─── POST /api/orders ──────────────────────────────────────────────────────────
// export const createOrder = asyncHandler(async (req: Request, res: Response) => {
//     const {
//         items,
//         deliveryAddress,
//         paymentMethod,
//         specialInstructions,
//         orderCode,
//         restaurantId,
//         branchId: bodyBranchId,
//         orderType,
//         tableNumber,
//         customerName,
//         email,
//         phone,
//     } = req.body;

//     // Idempotency check: only if orderCode is provided, otherwise skip to prevent "order-undefined" collision
//     const idempotencyKey = (req.headers['idempotency-key'] as string) || (orderCode ? `order-${orderCode}` : null);

//     if (idempotencyKey) {
//         const existing = await IdempotencyModel.findOne({ key: idempotencyKey });
//         if (existing) {
//             return res.status(200).json({
//                 success: true,
//                 message: 'Order already processed (idempotency hit).',
//                 data: existing.responsePayload,
//             });
//         }
//     }

//     const paymentResponse = await OrderService.createBulletproofOrder({
//         userId: req.user?._id?.toString(),
//         userObject: req.user, // Pass the full user object for role-based tracking
//         orderCode,
//         branchId: (req.branchId || bodyBranchId || restaurantId) as string,
//         items,
//         deliveryAddress,
//         paymentMethod: paymentMethod as 'COD' | 'STRIPE' | 'BANK',
//         orderType: orderType as 'online' | 'dinein' | 'takeaway',
//         tableNumber,
//         customerName,
//         email,
//         phone,
//         specialInstructions,
//         receiptBuffer: req.file?.buffer,
//     });

//     if (idempotencyKey) {
//         await IdempotencyModel.create({
//             key: idempotencyKey,
//             responsePayload: paymentResponse,
//             expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
//         });
//     }

//     // Emit Socket.io event for new order created
//     if (paymentResponse.order && paymentResponse.order._id) {
//         socketEvents.broadcastOrderCreated(
//             (req.branchId || bodyBranchId || restaurantId) as string,
//             paymentResponse.order
//         );
//     }

//     res.status(201).json({
//         success: true,
//         message: paymentResponse.message || 'Order created successfully.',
//         data: paymentResponse,
//     });
// });
//note: test code 

export const createOrder = asyncHandler(async (req: Request, res: Response) => {
    const {
        items,
        deliveryAddress,
        paymentMethod,
        specialInstructions,
        orderCode,
        restaurantId,
        branchId: bodyBranchId,
        orderType,
        tableNumber,
        customerName,
        email,
        phone,
    } = req.body;

    // Idempotency check: only if orderCode is provided, otherwise skip to prevent "order-undefined" collision
    const idempotencyKey = (req.headers['idempotency-key'] as string) || (orderCode ? `order-${orderCode}` : null);

    if (idempotencyKey) {
        const existing = await IdempotencyModel.findOne({ key: idempotencyKey });
        if (existing) {
            return res.status(200).json({
                success: true,
                message: 'Order already processed (idempotency hit).',
                data: existing.responsePayload,
            });
        }
    }
//note:test code 

if (orderType === 'dinein' && tableNumber) {
const resolvedBranchId = (req.branchId || bodyBranchId || restaurantId) as string;

const table = await TableModel.findOne({
    branchId: resolvedBranchId,
    tableNumber: Number(tableNumber),
});

if (!table) {
    throw new AppError(`Table ${tableNumber} not found.`, 404);
}

const today = new Date();
today.setHours(0, 0, 0, 0);

const dayEnd = new Date(today);
dayEnd.setHours(23, 59, 59, 999);

const now = new Date();

const earlyGraceMs = 15 * 60 * 1000;
const lateGraceMs = 15 * 60 * 1000;

const reservations = await TableBookingModel.find({
    branchId: resolvedBranchId,
    table: table._id,
    date: { $gte: today, $lte: dayEnd },
    status: { $in: ['pending', 'confirmed', 'seated'] },
}).sort({ time: 1 });

const buildDateTime = (bookingDate: Date, timeStr: string) => {
    const dt = new Date(bookingDate);
    const [hours, minutes] = timeStr.split(':').map(Number);

    dt.setHours(hours, minutes, 0, 0);

    return dt;
};

const currentReservation = reservations.find((booking) => {
    const start = buildDateTime(booking.date, booking.time);

    const end = new Date(
        start.getTime() + (booking.duration || 60) * 60000
    );

    const reservationStart = new Date(
        start.getTime() - earlyGraceMs
    );

    const reservationEnd = new Date(
        end.getTime() + lateGraceMs
    );

    return (
        now >= reservationStart &&
        now <= reservationEnd
    );
});

const activeOrder = await OrderModel.findOne({
    branchId: resolvedBranchId,
    orderType: 'dinein',
    tableNumber: String(tableNumber),
    orderStatus: {
        $in: [
            'CREATED',
            'CONFIRMED',
            'PREPARING',
            'READY',
            'SERVED',
        ],
    },
});

if (activeOrder) {
    throw new AppError(
        `Table ${tableNumber} already has an active order.`,
        400
    );
}

if (currentReservation) {
    if (currentReservation.status !== 'seated') {
        currentReservation.status = 'seated';
        await currentReservation.save();
    }
}


}


    if (paymentMethod === 'STRIPE') {
        const resolvedBranchId = (req.branchId || bodyBranchId || restaurantId) as string;
        const sessionResponse = await OrderService.createStripeCheckoutSession({
            userId: req.user?._id?.toString(),
            userObject: req.user,
            branchId: resolvedBranchId,
            items,
            deliveryAddress,
            paymentMethod: 'STRIPE',
            orderType: orderType as 'online' | 'dinein' | 'takeaway',
            tableNumber,
            customerName,
            email,
            phone,
            specialInstructions,
        });

        if (idempotencyKey) {
            await IdempotencyModel.create({
                key: idempotencyKey,
                responsePayload: {
                    success: true,
                    message: 'Stripe checkout session created.',
                    data: sessionResponse,
                },
                expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Stripe checkout session created.',
            data: sessionResponse,
        });
    }

    const paymentResponse = await OrderService.createBulletproofOrder({
        userId: req.user?._id?.toString(),
        userObject: req.user, // Pass the full user object for role-based tracking
        orderCode,
        branchId: (req.branchId || bodyBranchId || restaurantId) as string,
        items,
        deliveryAddress,
        paymentMethod: paymentMethod as 'COD' | 'STRIPE' | 'BANK',
        orderType: orderType as 'online' | 'dinein' | 'takeaway',
        tableNumber,
        customerName,
        email,
        phone,
        specialInstructions,
        receiptBuffer: req.file?.buffer,
    });

    if (idempotencyKey) {
        await IdempotencyModel.create({
            key: idempotencyKey,
            responsePayload: paymentResponse,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        });
    }

    // Emit Socket.io event for new order created
    if (paymentResponse.order && paymentResponse.order._id) {
        socketEvents.broadcastOrderCreated(
            (req.branchId || bodyBranchId || restaurantId) as string,
            paymentResponse.order
        );
    }

    res.status(201).json({
        success: true,
        message: paymentResponse.message || 'Order created successfully.',
        data: paymentResponse,
    });
});
// Alias — supports frontend's specific Stripe endpoint path
export const stripeCheckout = asyncHandler(async (req: Request, res: Response) => {
    const {
        items,
        deliveryAddress,
        restaurantId,
        branchId: bodyBranchId,
        orderType,
        tableNumber,
        customerName,
        email,
        phone,
        specialInstructions,
    } = req.body;

    const resolvedBranchId = (req.branchId || bodyBranchId || restaurantId) as string;

    // Dine-in table check
    if (orderType === 'dinein' && tableNumber) {
        const table = await TableModel.findOne({
            branchId: resolvedBranchId,
            tableNumber: Number(tableNumber),
        });

        if (!table) {
            throw new AppError(`Table ${tableNumber} not found.`, 404);
        }

        const activeOrder = await OrderModel.findOne({
            branchId: resolvedBranchId,
            orderType: 'dinein',
            tableNumber: String(tableNumber),
            orderStatus: { $in: ['CREATED', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED'] },
        });

        if (activeOrder) {
            throw new AppError(`Table ${tableNumber} already has an active order.`, 400);
        }
    }

    const sessionResponse = await OrderService.createStripeCheckoutSession({
        userId: req.user?._id?.toString(),
        userObject: req.user,
        branchId: resolvedBranchId,
        items,
        deliveryAddress,
        paymentMethod: 'STRIPE',
        orderType: orderType as 'online' | 'dinein' | 'takeaway',
        tableNumber,
        customerName,
        email,
        phone,
        specialInstructions,
    });

    res.status(200).json({
        success: true,
        message: 'Stripe checkout session created.',
        data: sessionResponse,
    });
});

// ─── GET /api/orders/my-orders ─────────────────────────────────────────────────
export const getMyOrders = asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string) || 8);

    const data = await OrderService.getUserOrders({
        userId: req.user!._id.toString(),
        page,
        limit,
    });

    res.status(200).json(new ApiResponse('My orders fetched successfully.', data));
});

// ─── GET /api/orders/:id ───────────────────────────────────────────────────────
export const getOrder = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    let order = await OrderRepository.findByIdOrCode(req.params.id as string);
    if (!order) {
        order = await healStripeOrder(req.params.id as string);
    }
    if (!order) return next(new AppError('Order not found.', 404));

    // Auth: own order or admin; guest dine-in (no user field) is public
    if (
        order.user &&
        order.user._id.toString() !== req.user?._id?.toString() &&
        req.user?.role !== 'admin'
    ) {
        return next(new AppError('You do not have permission to view this order.', 403));
    }

    res.status(200).json(new ApiResponse('Order fetched successfully.', order));
});

// ─── GET /api/orders (admin) ───────────────────────────────────────────────────
export const getAllOrders = asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string) || 10);
    const search = (req.query.search as string) || '';
    const branchIdFromHeader = (req.headers['x-branch-id'] as string) || '';

    const data = await OrderService.getAllOrders({ 
        userObject: req.user, 
        page, 
        limit, 
        search,
        branchId: branchIdFromHeader 
    });
    res.status(200).json(new ApiResponse('All orders fetched successfully.', data));
});

// ─── GET /api/orders/:id/status (public polling) ──────────────────────────────
export const getOrderStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    let order = await OrderRepository.findByCode(req.params.id as string);
    if (!order) {
        order = await healStripeOrder(req.params.id as string);
    }
    if (!order) return next(new AppError('Order not found.', 404));

    res.status(200).json(new ApiResponse('Order status fetched.', {
        orderId: order.orderCode,
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        isPaid: order.isPaid,
        updatedAt: order.updatedAt,
    }));
});

// ─── PATCH /api/orders/:id/status (admin) ─────────────────────────────────────
export const updateOrderStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { orderStatus } = req.body;
    const branchIdFromHeader = (req.headers['x-branch-id'] as string) || '';
    const updated = await OrderService.updateOrderStatus({
        orderId: req.params.id as string,
        branchId: branchIdFromHeader || (req.branchId as string),
        userObject: req.user as any,
        newStatus: orderStatus,
    });

    // Emit Socket.io event for order status change
    if (updated && updated._id) {
        socketEvents.broadcastOrderStatusChange(
            updated._id.toString(),
            branchIdFromHeader || (req.branchId as string),
            updated.user?.toString(),
            orderStatus,
            {
                orderCode: updated.orderCode,
                previousStatus: req.body.previousStatus,
                updatedBy: req.user?.name || req.user?.email,
            }
        );
    }

    res.status(200).json(new ApiResponse(`Order status updated to '${orderStatus}'.`, updated));
});

// ─── PATCH /api/orders/:id/verify-bank (admin) ────────────────────────────────
export const verifyBankTransfer = asyncHandler(async (req: Request, res: Response) => {
    const { isApproved } = req.body;
    const order = await OrderService.verifyBankTransfer({
        orderId: req.params.id as string,
        branchId: req.branchId as string,
        isApproved: isApproved as boolean,
    });

    res.status(200).json(
        new ApiResponse(`Bank transfer ${isApproved ? 'approved' : 'rejected'}.`, order),
    );
});

// ─── POST /api/orders/cleanup-expired (admin / cron) ──────────────────────────
export const cleanupExpiredOrders = asyncHandler(async (_req: Request, res: Response) => {
    const count = await OrderService.cancelExpiredOrders();
    res.status(200).json(
        new ApiResponse(`Cancelled ${count} expired orders.`, { cancelledCount: count }),
    );
});

// ─── GET /api/orders/stats (admin) ────────────────────────────────────────────
export const getOrderStats = asyncHandler(async (req: Request, res: Response) => {
    const branchIdFromHeader = (req.headers['x-branch-id'] as string) || '';
    const stats = await OrderService.getOrderStats(req.user, branchIdFromHeader);
    res.status(200).json(new ApiResponse('Order stats fetched.', stats));
});

// ─── PATCH /api/orders/:id/serve (waiter) ──────────────────────────────────────
export const serveOrder = asyncHandler(async (req: Request, res: Response) => {
    const updated = await OrderService.serveOrder(
        req.params.id as string,
        req.user!._id.toString(),
        req.branchId as string
    );

    res.status(200).json(new ApiResponse('Order marked as served.', updated));
});

// ─── Self-Healing Fallback for Stripe Checkout (Webhook Fallback) ─────────────
async function healStripeOrder(orderCode: string): Promise<any | null> {
    try {
        console.log(`[Self-Healing] Attempting to recover order for code: ${orderCode}`);
        const stripe = (await import('../../config/stripe')).default;
        
        // List the last 20 checkout sessions without expand to prevent API schema errors
        const sessions = await stripe.checkout.sessions.list({
            limit: 20
        });
        
        const matchingSession = sessions.data.find(s => s.metadata?.orderCode === orderCode);
        if (!matchingSession) {
            console.warn(`[Self-Healing] No matching Stripe session found for orderCode: ${orderCode}`);
            return null;
        }

        // Retrieve the full session with payment_intent expanded safely
        const session = await stripe.checkout.sessions.retrieve(matchingSession.id, {
            expand: ['payment_intent']
        });

        // Validate payment status
        if (session.payment_status !== 'paid') {
            console.warn(`[Self-Healing] Session for ${orderCode} is found but not paid. Status: ${session.payment_status}`);
            return null;
        }

        // Prevent race conditions: check DB again
        const doubleCheck = await OrderModel.findOne({ orderCode });
        if (doubleCheck) {
            console.log(`[Self-Healing] Order ${orderCode} already exists in DB (race condition handled).`);
            return doubleCheck;
        }

        const {
            branchId,
            serializedItems,
            userId,
            orderType,
            tableNumber,
            customerName,
            email,
            phone,
            street,
            city,
            state,
            zipCode,
            specialInstructions
        } = session.metadata || {};

        if (!branchId || !serializedItems) {
            console.error('[Self-Healing] ERROR: Missing metadata in Stripe session.');
            return null;
        }

        // Parse serialized items
        const itemsArray = serializedItems.split(',').map((serializedItem: string) => {
            const [menuItemId, quantityStr, spiceLevel, addonsJoined] = serializedItem.split(':');
            const quantity = parseInt(quantityStr, 10) || 1;
            const addons = addonsJoined ? addonsJoined.split('|') : [];
            return {
                menuItemId,
                quantity,
                spiceLevel: spiceLevel || 'Normal',
                addons
            };
        });

        // Fetch menu items
        const { MenuRepository } = await import('../product/product.repository');
        const menuItems = await MenuRepository.findByIds(itemsArray.map(i => i.menuItemId));
        const validatedItems = itemsArray.map(item => {
            const mi = menuItems.find(m => m._id.toString() === item.menuItemId);
            if (!mi) {
                throw new Error(`Menu item ${item.menuItemId} not found during self-healing order validation.`);
            }
            return {
                menuItem: mi._id,
                name: mi.name,
                image: mi.image?.url ?? '',
                quantity: item.quantity,
                price: mi.price,
                spiceLevel: item.spiceLevel,
                addons: item.addons,
            };
        });

        const { calculateOrderTotals } = await import('../../domain/order/order.calculator');
        const totals = calculateOrderTotals(validatedItems, orderType as any);

        let order: any = null;
        const { runTransactionWithRetry } = await import('../../utils/transaction');
        const { StockService } = await import('../stock/stock.service');
        const { OrderOrchestrator } = await import('./order.orchestrator');

        await runTransactionWithRetry(async (dbSession) => {
            const guestUserId = userId && mongoose.isValidObjectId(userId) ? userId : undefined;
            const [newOrder] = await OrderModel.create(
                [
                    {
                        user: guestUserId,
                        branchId: new mongoose.Types.ObjectId(branchId),
                        orderCode,
                        items: validatedItems,
                        orderType: orderType,
                        tableNumber: tableNumber || undefined,
                        customerName: customerName || undefined,
                        email: email || undefined,
                        phone: phone || undefined,
                        deliveryAddress: {
                            street: street || undefined,
                            city: city || undefined,
                            state: state || undefined,
                            zipCode: zipCode || undefined,
                        },
                        paymentMethod: 'STRIPE',
                        subTotal: totals.subTotal,
                        tax: totals.tax,
                        deliveryFee: totals.deliveryFee,
                        totalAmount: totals.totalAmount,
                        paymentStatus: 'paid',
                        isPaid: true,
                        orderStatus: 'CREATED',
                        statusHistory: [{ status: 'CREATED', time: new Date() }],
                        specialInstructions: specialInstructions || undefined,
                        expiresAt: new Date(Date.now() + 30 * 60 * 1000),
                        waiterFlow: {
                            createdBy: guestUserId,
                        }
                    }
                ],
                { session: dbSession }
            );

            order = newOrder;

            const reservationTTL = parseInt(process.env.STOCK_RESERVATION_TTL_MINUTES || '10', 10);
            await StockService.reserveStock(order, dbSession, reservationTTL);

            await OrderOrchestrator.handlePaymentSuccess(order, dbSession, {
                stripePaymentIntentId: typeof session.payment_intent === 'string'
                    ? session.payment_intent
                    : (session.payment_intent as any)?.id,
                stripeCheckoutSessionId: session.id
            });
        });

        // Emit Socket.io event for order created
        try {
            socketEvents.broadcastOrderCreated(branchId, order);
        } catch (sockErr) {
            console.error('[Self-Healing] Socket broadcast error:', sockErr);
        }

        console.log(`[Self-Healing] SUCCESS: Order ${orderCode} created successfully.`);
        return order;
    } catch (err: any) {
        console.error(`[Self-Healing] Failed to heal order ${orderCode}:`, err);
        return null;
    }
}


