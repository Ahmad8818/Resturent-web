import { Request, Response } from 'express';
import { randomBytes } from 'node:crypto';
import { buildAuthorizationScope, requireRequestScope, requireConcreteBranch } from '../../utils/authorizationScope';
import asyncHandler from '../../utils/asyncHandler';
import AppError from '../../utils/AppError';
import { ApiResponse } from '../../utils/ApiResponse';
import socketEvents from '../../websocket/socketEvents';
import OrderService, { digest } from './order.service';
import { OrderRepository } from './order.repository';
import { Types } from 'mongoose';
import { createOrderSchema } from '../../schemas/order.schema';

function guestCredential(req: Request) {
    const value = req.get('x-guest-token');
    if (value !== undefined && !/^[a-f0-9]{64}$/i.test(value)) throw new AppError('Invalid guest checkout credential.', 400);
    return value;
}

async function checkout(req: Request, res: Response, stripeOnly = false) {
    if (!req.restaurantId || !req.branchId || req.scope?.userId !== 'public') throw new AppError('Select a storefront branch.', 400);
    if (req.user && req.user.role !== 'user') {
        const actor = await buildAuthorizationScope(req, req.user);
        if (actor.restaurantId !== req.restaurantId || !actor.allowedBranchIds.includes(req.branchId)) throw new AppError('Unauthorized branch.', 403);
    }
    const body = createOrderSchema.parse(req.body);
    const paymentMethod = stripeOnly ? 'STRIPE' : body.paymentMethod;
    if (paymentMethod !== 'COD' && paymentMethod !== 'STRIPE' && paymentMethod !== 'BANK') throw new AppError('Unsupported payment.', 400);
    const requestKey = req.get('idempotency-key') ?? body.orderCode;
    if (requestKey && requestKey.length > 200) throw new AppError('Checkout key too long.', 400);
    const supplied = guestCredential(req);
    if (!req.user && requestKey && !supplied) throw new AppError('Guest checkout retries require a private guest token.', 400);
    const token = !req.user ? supplied ?? randomBytes(32).toString('hex') : undefined;
    const result = await OrderService.createBulletproofOrder({ ...body, restaurantId:req.restaurantId, branchId:req.branchId,
        paymentMethod, userObject:req.user, guestTokenHash:token && digest(token), requestKey, receiptBuffer:req.file?.buffer });
    const receipt = await OrderRepository.readReceipt(String(result.order._id), { restaurantId:req.restaurantId, branchId:req.branchId });
    if (!result.replay && paymentMethod !== 'STRIPE') socketEvents.broadcastOrderCreated(req.branchId, result.order);
    res.status(result.replay || paymentMethod === 'STRIPE' ? 200 : 201).json(new ApiResponse('Checkout received.', {
        order:receipt, orderCode:result.order.orderCode, checkoutUrl:result.checkoutUrl, ...(!supplied && token && { guestToken:token }),
    }));
}

export const createOrder = asyncHandler((req: Request,res: Response) => checkout(req,res));
export const stripeCheckout = asyncHandler((req: Request,res: Response) => checkout(req,res,true));
export const quoteOrder = asyncHandler(async(req: Request,res: Response) => {
    if (!req.branchId) throw new AppError('Select a storefront branch.',400);
    const { amounts, taxRate, currency, snapshot, lines } = await OrderService.quote(req.body.items, req.branchId, req.body.orderType);
    const unitPrices = Object.fromEntries(lines.map((line, index) => [
        (line.isDeal ? 'deal:' : 'product:') + line.menuItem, snapshot?.unitPrices[index] ?? line.price,
    ]));
    res.json(new ApiResponse('Checkout quote.', { ...amounts, taxRate, currency, unitPrices }));
});

async function readOrder(req: Request, statusOnly: boolean) {
    const identifier = String(req.params.id);
    let access;
    if (req.user && req.user.role !== 'user') {
        const scope = await buildAuthorizationScope(req,req.user);
        access = OrderRepository.workforceAccess(scope);
    } else {
        const token = guestCredential(req);
        const alternatives = [...(req.user ? [{ user:req.user._id }] : []),
            ...(token ? [{ user:null, guestTokenHash:digest(token) }] : [])];
        if (!alternatives.length) throw new AppError('Order not found.',404);
        access = { $or:alternatives, ...(req.restaurantId && {restaurantId:req.restaurantId}), ...(req.branchId && {branchId:req.branchId}) };
    }
    const order = await OrderRepository.readReceipt(identifier,access,statusOnly);
    if (!order) throw new AppError('Order not found.',404);
    return order;
}

export const getOrder = asyncHandler(async(req:Request,res:Response) => {
    res.json(new ApiResponse('Order fetched successfully.',await readOrder(req,false)));
});
export const getOrderStatus = asyncHandler(async(req:Request,res:Response) => {
    const order = await readOrder(req,true);
    res.json(new ApiResponse('Order status fetched.', { orderId:order.orderCode, orderStatus:order.orderStatus,
        paymentStatus:order.paymentStatus,isPaid:order.isPaid,updatedAt:order.updatedAt }));
});

export const validateCartItems = asyncHandler(async (req: Request, res: Response) => {
    const branchId = req.headers['x-branch-id'] as string | undefined;
    if (!branchId || !Types.ObjectId.isValid(branchId)) {
        throw new AppError('A valid selected branch is required.', 400);
    }

    await OrderService.validateCartItems(req.body.items, branchId);
    res.status(200).json({
        success: true,
        message: 'Cart items are available.',
        data: { available: true },
    });
});

export const getMyOrders = asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string) || 8);
    const branchId = req.query.branchId as string | undefined;

    const data = await OrderService.getUserOrders({
        userId: req.user!._id.toString(),
        page,
        limit,
        branchId,
    });

    res.status(200).json(new ApiResponse('My orders fetched successfully.', data));
});

export const getAllOrders = asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string) || 10);
    const search = (req.query.search as string) || '';
    const data = await OrderService.getAllOrders({ page,limit:Math.min(limit,100),search,scope:requireRequestScope(req) });
    res.status(200).json(new ApiResponse('All orders fetched successfully.', data));
});

export const updateOrderStatus = asyncHandler(async (req: Request, res: Response) => {
    const { orderStatus } = req.body;
    const updated = await OrderService.updateOrderStatus({
        orderId: req.params.id as string,
        scope: requireRequestScope(req),
        userObject: req.user!,
        newStatus: orderStatus,
    });

    // Emit Socket.io event for order status change
    if (updated && updated._id) {
        socketEvents.broadcastOrderStatusChange(
            updated._id.toString(),
            String(updated.branchId),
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
    requireConcreteBranch(req);
    const { isApproved } = req.body;
    const order = await OrderService.verifyBankTransfer({
        restaurantId: requireRequestScope(req).restaurantId!,
        orderId: req.params.id as string,
        branchId: req.branchId as string,
        isApproved: isApproved as boolean,
    });

    res.status(200).json(
        new ApiResponse(`Bank transfer ${isApproved ? 'approved' : 'rejected'}.`, order),
    );
});

// ─── POST /api/orders/cleanup-expired (admin / cron) ──────────────────────────
export const cleanupExpiredOrders = asyncHandler(async (req: Request, res: Response) => {
    const count = await OrderService.cancelExpiredOrders(requireRequestScope(req));
    res.status(200).json(
        new ApiResponse(`Cancelled ${count} expired orders.`, { cancelledCount: count }),
    );
});

// ─── GET /api/orders/stats (admin) ────────────────────────────────────────────
export const getOrderStats = asyncHandler(async (req: Request, res: Response) => {
    const stats = await OrderService.getOrderStats(requireRequestScope(req));
    res.status(200).json(new ApiResponse('Order stats fetched.', stats));
});

// ─── PATCH /api/orders/:id/serve (waiter) ──────────────────────────────────────
export const serveOrder = asyncHandler(async (req: Request, res: Response) => {
    const updated = await OrderService.serveOrder(
        req.params.id as string,
        requireRequestScope(req)
    );

    res.status(200).json(new ApiResponse('Order marked as served.', updated));
});

