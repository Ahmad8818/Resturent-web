import { Router } from 'express';
import * as loyaltyController from './loyalty.controller';
import protect from '../../middleware/protect';
import restrictTo from '../../middleware/restrictTo';
import attachBranch from '../../middleware/attachBranch';

const router = Router();

// Attach branch context
router.use(attachBranch);

/**
 * ═══════════════════════════════════════════════════════════════
 * CUSTOMER ENDPOINTS (Authenticated)
 * ═══════════════════════════════════════════════════════════════
 */

/**
 * GET /api/loyalty/my-account
 * Get user's loyalty account and points
 */
router.get('/my-account', protect, loyaltyController.getMyLoyaltyAccount);

/**
 * POST /api/loyalty/check-redemption
 * Check if points can be redeemed (without actually redeeming)
 * Body: { pointsToRedeem }
 */
router.post(
    '/check-redemption',
    protect,
    loyaltyController.checkRedemption
);

/**
 * POST /api/loyalty/redeem
 * Redeem points for discount on order
 * Body: { pointsToRedeem, orderId }
 */
router.post(
    '/redeem',
    protect,
    loyaltyController.redeemPoints
);

/**
 * GET /api/loyalty/benefits/:tier
 * Get benefits for a specific tier
 * Params: tier = BRONZE | SILVER | GOLD | PLATINUM
 */
router.get('/benefits/:tier', loyaltyController.getTierBenefits);

/**
 * GET /api/loyalty/leaderboard
 * Get top spenders leaderboard
 * Query: ?limit=10
 */
router.get('/leaderboard', loyaltyController.getLeaderboard);

/**
 * ═══════════════════════════════════════════════════════════════
 * ADMIN ENDPOINTS
 * ═══════════════════════════════════════════════════════════════
 */

/**
 * GET /api/loyalty/stats
 * Get loyalty program statistics for admin dashboard
 */
router.get(
    '/stats',
    protect,
    restrictTo('admin', 'manager'),
    loyaltyController.getLoyaltyStats
);

export default router;
