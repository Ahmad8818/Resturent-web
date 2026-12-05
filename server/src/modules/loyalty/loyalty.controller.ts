import { Request, Response, NextFunction } from 'express';
import { requireRequestScope, workforceBranchFilter } from '../../utils/authorizationScope';
import LoyaltyService from './loyalty.service';
import { LoyaltyTier } from './loyalty.model';
import AppError from '../../utils/AppError';
import asyncHandler from '../../utils/asyncHandler';

function memberScope(req: Request) {
    if (!req.user || req.user.role !== 'user') throw new AppError('Customer account required.', 403);
    if (!req.restaurantId || !req.branchId) throw new AppError('Select a storefront branch.', 400);
    if (req.user.restaurantId && String(req.user.restaurantId) !== req.restaurantId) throw new AppError('Customer restaurant mismatch.', 403);
    return { restaurantId: req.restaurantId, branchId: req.branchId, userId: String(req.user._id) };
}

export const getMyLoyaltyAccount = asyncHandler(
    async (req: Request, res: Response) => {
        const account = await LoyaltyService.getOrCreateLoyaltyAccount(memberScope(req));
        const tierBenefits = LoyaltyService.getTierBenefits(account.tier);

        res.status(200).json({
            status: 'success',
            data: {
                account,
                tierBenefits,
                nextTierAt: getNextTierThreshold(account.totalSpent),
            },
        });
    }
);

/**
 * Get loyalty benefits for tier
 * GET /api/loyalty/benefits/:tier
 */
export const getTierBenefits = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const { tier } = req.params;

        const validTiers = ['BRONZE', 'SILVER', 'GOLD', 'PLATINUM'];
        if (!validTiers.includes(tier as string)) {
            return next(new AppError('Invalid tier', 400));
        }

        const benefits = LoyaltyService.getTierBenefits(tier as LoyaltyTier);

        res.status(200).json({
            status: 'success',
            data: benefits,
        });
    }
);

/**
 * Get leaderboard
 * GET /api/loyalty/leaderboard
 */
export const getLeaderboard = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const scope = requireRequestScope(req);
        const branches = workforceBranchFilter(scope).branchId.$in;
        const limit = Number(req.query.limit ?? 10);
        if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new AppError('Invalid leaderboard limit.', 400);

        const leaderboard = await LoyaltyService.getLeaderboard(scope.restaurantId!, branches, limit);

        res.status(200).json({
            status: 'success',
            count: leaderboard.length,
            data: leaderboard,
        });
    }
);

/**
 * Get loyalty statistics (admin/manager)
 * GET /api/loyalty/stats
 */
export const getLoyaltyStats = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const scope = requireRequestScope(req);
        const stats = await LoyaltyService.getLoyaltyStats(scope.restaurantId!, workforceBranchFilter(scope).branchId.$in);

        res.status(200).json({
            status: 'success',
            data: stats,
        });
    }
);

/**
 * Redeem points (used during checkout)
 * POST /api/loyalty/redeem
 */
export const redeemPoints = asyncHandler(async (req: Request, res: Response) => {
    const data = await LoyaltyService.redeemPoints(memberScope(req), req.body?.pointsToRedeem, req.body?.orderId);
    res.json({ status: 'success', message: 'Points redeemed', data });
});

export const checkRedemption = asyncHandler(async (req: Request, res: Response) => {
    const data = await LoyaltyService.checkRedemption(memberScope(req), req.body?.pointsToRedeem);
    res.json({ status: 'success', valid: true, data });
});

// Helper function to get next tier threshold
function getNextTierThreshold(totalSpent: number): {
    nextTier: string | null;
    spentSoFar: number;
    neededAmount: number;
} {
    const thresholds = {
        SILVER: 50000,
        GOLD: 150000,
        PLATINUM: 300000,
    };

    for (const [tier, amount] of Object.entries(thresholds)) {
        if (totalSpent < amount) {
            return {
                nextTier: tier,
                spentSoFar: totalSpent,
                neededAmount: amount - totalSpent,
            };
        }
    }

    return {
        nextTier: null, // Already at PLATINUM
        spentSoFar: totalSpent,
        neededAmount: 0,
    };
}

export default {
    getMyLoyaltyAccount,
    getTierBenefits,
    getLeaderboard,
    getLoyaltyStats,
    redeemPoints,
    checkRedemption,
};
