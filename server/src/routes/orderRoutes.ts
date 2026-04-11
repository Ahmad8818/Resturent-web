import { Router } from 'express';
import {
    createOrder,
    getMyOrders, getOrder, getAllOrders,
    updateOrderStatus, getOrderStatus, getOrderStats,
    verifyBankTransfer, cleanupExpiredOrders,
} from '../controllers/orderController';
import { handleStripeWebhook } from '../controllers/webhookController';
import protect      from '../middleware/protect';
import restrictTo   from '../middleware/restrictTo';
import upload       from '../middleware/multer';
import validateReq, { ValidationSource } from '../middleware/validateReq';
import extractUser  from '../middleware/extractUser';

// Domain-scoped Zod schemas
import {
    createOrderSchema,
    updateOrderStatusSchema,
    verifyBankTransferSchema,
    orderIdParamSchema,
} from '../schemas/order.schema';

const createOrderRouter = () => {
    const router = Router();

    // ── Stripe webhook — raw body required, registered before express.json() ──
    router.post('/stripe-webhook', handleStripeWebhook);

    // ── Public: create order (guest dine-in allowed) ──────────────────────────
    router.post(
        '/',
        extractUser,                                 // Optional auth
        upload.single('receipt'),                   // Bank Transfer proof upload
        validateReq(createOrderSchema),              // Body validation
        createOrder,
    );

    // ── Stripe-specific alias ─────────────────────────────────────────────────
    router.post(
        '/stripe-checkout',
        extractUser,
        validateReq(createOrderSchema),
        createOrder,
    );

    // ── Authenticated user ────────────────────────────────────────────────────
    router.get('/my-orders', protect, getMyOrders);

    // ── Admin endpoints ───────────────────────────────────────────────────────
    router.get('/stats',   protect, restrictTo('admin', 'manager'), getOrderStats);
    router.get('/',        protect, restrictTo('admin', 'manager', 'kitchen', 'waiter', 'delivery'), getAllOrders);

    router.post(
        '/cleanup-expired',
        protect,
        restrictTo('admin'),
        cleanupExpiredOrders,
    );

    // ── Public status polling (no auth — used by order-tracking page) ─────────
    router.get('/:id/status', getOrderStatus);

    // ── Single order detail ───────────────────────────────────────────────────
    router.get(
        '/:id',
        extractUser,
        validateReq(orderIdParamSchema, ValidationSource.PARAMS),
        getOrder,
    );

    // ── Admin: update status ──────────────────────────────────────────────────
    router.patch(
        '/:id/status',
        protect,
        restrictTo('admin'),
        validateReq(orderIdParamSchema,      ValidationSource.PARAMS),
        validateReq(updateOrderStatusSchema, ValidationSource.BODY),
        updateOrderStatus,
    );

    // ── Admin: approve / reject bank transfer ─────────────────────────────────
    router.patch(
        '/:id/verify-bank',
        protect,
        restrictTo('admin'),
        validateReq(orderIdParamSchema,        ValidationSource.PARAMS),
        validateReq(verifyBankTransferSchema,  ValidationSource.BODY),
        verifyBankTransfer,
    );

    return router;
};

export default createOrderRouter;
