import { Router } from 'express';
import * as deliveryController from './delivery.controller';
import protect from '../../middleware/protect';
import restrictTo from '../../middleware/restrictTo';
import attachBranch from '../../middleware/attachBranch';

const router = Router();

// Attach branch context
router.use(attachBranch);

/**
 * ═══════════════════════════════════════════════════════════════════
 * CUSTOMER ENDPOINTS (Authenticated)
 * ═══════════════════════════════════════════════════════════════════
 */


/**
 * GET /api/delivery/history
 * Get customer's delivery history (paginated)
 * Query: ?page=1&limit=10
 */
router.get(
    '/history',
    protect,
    deliveryController.getDeliveryHistory
);

/**
 * PATCH /api/delivery/:deliveryId/verify-otp
 * Verify OTP to confirm delivery
 * Body: { otp, customerName }
 */
router.patch(
    '/:deliveryId/verify-otp',
    protect,
    deliveryController.verifyDeliveryOTP
);

/**
 * POST /api/delivery/:deliveryId/rate
 * Rate delivery after completion
 * Body: { rating: 1-5, feedback: string }
 */
router.post(
    '/:deliveryId/rate',
    protect,
    deliveryController.rateDelivery
);

/**
 * ═══════════════════════════════════════════════════════════════════
 * DRIVER ENDPOINTS (Authenticated, delivery role only)
 * ═══════════════════════════════════════════════════════════════════
 */

/**
 * GET /api/delivery/my-active-deliveries
 * Get all active deliveries for logged-in driver
 */
router.get(
    '/',
    protect,
    restrictTo('delivery'),
    deliveryController.getMyActiveDeliveries
);

/**
 * PATCH /api/delivery/:deliveryId/location
 * Update driver location (real-time tracking)
 * Body: { latitude, longitude, accuracy? }
 */
router.patch(
    '/:deliveryId/location',
    protect,
    restrictTo('delivery'),
    deliveryController.updateDriverLocation
);

/**
 * PATCH /api/delivery/:deliveryId/picked-up
 * Mark order as picked up from branch
 */
router.patch(
    '/:deliveryId/picked-up',
    protect,
    restrictTo('delivery'),
    deliveryController.markPickedUp
);

/**
 * PATCH /api/delivery/:deliveryId/failed
 * Mark delivery as failed
 * Body: { reason: string }
 */
router.patch(
    '/:deliveryId/failed',
    protect,
    restrictTo('delivery'),
    deliveryController.markDeliveryFailed
);

/**
 * ═══════════════════════════════════════════════════════════════════
 * ADMIN/MANAGER ENDPOINTS
 * ═══════════════════════════════════════════════════════════════════
 */

/**
 * POST /api/delivery/create-tracking
 * Create delivery tracking for online order
 * Body: { orderId, driverId, pickupLocation, deliveryLocation }
 */
router.post(
    '/create-tracking',
    protect,
    restrictTo('admin', 'manager'),
    deliveryController.createDeliveryTracking
);

/**
 * GET /api/delivery/stats
 * Get delivery statistics for branch
 */
router.get(
    '/stats',
    protect,
    restrictTo('admin', 'manager'),
    deliveryController.getDeliveryStats
);

/**
 * GET /api/delivery/:deliveryId
 * Get delivery tracking details (real-time)
 */
router.get('/:deliveryId', protect, deliveryController.getDeliveryTracking);

export default router;
