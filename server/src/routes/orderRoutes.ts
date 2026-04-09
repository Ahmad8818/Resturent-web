import { Router } from 'express';
import {
    createOrder,
    getMyOrders, getOrder, getAllOrders,
    updateOrderStatus, getOrderStatus, getOrderStats,
    verifyBankTransfer, cleanupExpiredOrders,
} from '../controllers/orderController';
import { handleStripeWebhook } from '../controllers/webhookController';
import protect from '../middleware/protect';
import restrictTo from '../middleware/restrictTo';
import upload from '../middleware/multer';

import validate, { ValidationSource } from '../middleware/validate';
import { createOrderSchema, idParamSchema } from '../schemas/additionalSchemas';

/**
 * Order routes with integrated payment handling
 */
const createOrderRouter = () => {
    const router = Router();

    // Stripe webhook must receive raw body — registered BEFORE express.json() in app.ts
    router.post('/stripe-webhook', handleStripeWebhook);

    // Public order creation (no auth required - dine-in can be guest checkout)
    // Takeaway and online orders will have their own auth checks in the controller
    router.post(
        '/',
        upload.single('receipt'), // File upload for Bank Transfer proof
        validate(createOrderSchema),
        createOrder
    );

    router.post(
        '/stripe-checkout',
        validate(createOrderSchema),
        createOrder
    );

    router.get('/my-orders', protect, getMyOrders);
    router.get('/stats', protect, restrictTo('admin'), getOrderStats);
    router.get('/:id', protect, validate(idParamSchema, ValidationSource.PARAMS), getOrder);
    router.get('/:id/status', getOrderStatus);  // Public endpoint - no auth required

    // Admin routes
    router.get('/', protect, restrictTo('admin'), getAllOrders);
    router.patch('/:id/status', protect, restrictTo('admin'), validate(idParamSchema, ValidationSource.PARAMS), updateOrderStatus);
    router.patch('/:id/verify-bank', protect, restrictTo('admin'), validate(idParamSchema, ValidationSource.PARAMS), verifyBankTransfer);
    router.post('/cleanup-expired', protect, restrictTo('admin'), cleanupExpiredOrders);

    return router;
};

export default createOrderRouter;
