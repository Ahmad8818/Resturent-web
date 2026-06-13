import { Router } from 'express';
import * as couponController from './coupon.controller';
import protect from '../../middleware/protect';
import restrictTo from '../../middleware/restrictTo';
import attachBranch from '../../middleware/attachBranch';

const router = Router();

// Attach branch context
router.use(attachBranch);

/**
 * ═══════════════════════════════════════════════════════════════
 * CUSTOMER ENDPOINTS (Public/Authenticated)
 * ═══════════════════════════════════════════════════════════════
 */

/**
 * POST /api/coupons/validate
 * Validate coupon code before applying to order
 * Body: { code, subTotal, orderType }
 */
router.post('/validate', couponController.validateCoupon);

/**
 * GET /api/coupons/active
 * Get all active coupons for current branch
 */
router.get('/active', couponController.getActiveCoupons);

/**
 * ═══════════════════════════════════════════════════════════════
 * ADMIN ENDPOINTS
 * ═══════════════════════════════════════════════════════════════
 */

/**
 * POST /api/coupons
 * Create new coupon (admin only)
 */
router.post(
    '/',
    protect,
    restrictTo('admin', 'manager'),
    couponController.createCoupon
);

/**
 * GET /api/coupons
 * Get all coupons with pagination
 */
router.get(
    '/',
    protect,
    restrictTo('admin', 'manager'),
    couponController.getAllCoupons
);

/**
 * GET /api/coupons/:couponId
 * Get single coupon details
 */
router.get(
    '/:couponId',
    protect,
    restrictTo('admin', 'manager'),
    couponController.getCoupon
);

/**
 * PATCH /api/coupons/:couponId
 * Update coupon
 */
router.patch(
    '/:couponId',
    protect,
    restrictTo('admin', 'manager'),
    couponController.updateCoupon
);

/**
 * DELETE /api/coupons/:couponId
 * Delete coupon
 */
router.delete(
    '/:couponId',
    protect,
    restrictTo('admin', 'manager'),
    couponController.deleteCoupon
);

export default router;
