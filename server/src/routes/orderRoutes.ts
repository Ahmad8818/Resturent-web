import { Router } from 'express';
import {
    createOrder, stripeCheckout, stripeWebhook,
    getMyOrders, getOrder, getAllOrders,
    updateOrderStatus, getOrderStatus, getOrderStats,
} from '../controllers/orderController';
import protect from '../middleware/protect';
import restrictTo from '../middleware/restrictTo';

import validate, { ValidationSource } from '../middleware/validate';
import { createOrderSchema, stripeCheckoutSchema, idParamSchema } from '../schemas/additionalSchemas';

/**
 * Order routes without Socket.IO dependency
 */
const createOrderRouter = () => {
    const router = Router();

    // Stripe webhook must receive raw body — registered BEFORE express.json()
    // (handled separately in app.ts with express.raw())
    router.post('/stripe-webhook', stripeWebhook);

    // Protected user routes
    router.post('/', protect, validate(createOrderSchema), createOrder);
    router.post('/stripe-checkout', protect, validate(stripeCheckoutSchema), stripeCheckout);
    router.get('/my-orders', protect, getMyOrders);
    router.get('/stats', protect, restrictTo('admin'), getOrderStats);
    router.get('/:id', protect, validate(idParamSchema, ValidationSource.PARAMS), getOrder);
    router.get('/:id/status', getOrderStatus);  // Public endpoint - no auth required

    // Admin routes
    router.get('/', protect, restrictTo('admin'), getAllOrders);
    router.patch('/:id/status', protect, restrictTo('admin'), validate(idParamSchema, ValidationSource.PARAMS), updateOrderStatus);

    return router;
};

export default createOrderRouter;
