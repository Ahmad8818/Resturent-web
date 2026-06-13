import { Request, Response, NextFunction } from 'express';
import LoyaltyService from './loyalty.service';
import AppError from '../../utils/AppError';
import asyncHandler from '../../utils/asyncHandler';

/**
 * Get my loyalty account
 * GET /api/loyalty/my-account
 */
export const getMyLoyaltyAccount = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const userId = (req as any).user?._id;
        const branchId = (req as any).branchId;

        if (!userId) {
            return next(new AppError('Unauthorized', 401));
        }

        let account = await LoyaltyService.getLoyaltyAccount(userId);

        // Create if doesn't exist
        if (!account) {
            account = await LoyaltyService.getOrCreateLoyaltyAccount(userId, branchId);
        }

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

        const benefits = LoyaltyService.getTierBenefits(tier as any);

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
        const branchId = (req as any).branchId;
        const limit = parseInt((req.query.limit as string) || '10');

        const leaderboard = await LoyaltyService.getLeaderboard(branchId, limit);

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
        const branchId = (req as any).branchId;

        const stats = await LoyaltyService.getLoyaltyStats(branchId);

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
export const redeemPoints = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const userId = (req as any).user?._id;
        const { pointsToRedeem, orderId } = req.body;

        if (!userId) {
            return next(new AppError('Unauthorized', 401));
        }

        if (!pointsToRedeem || !orderId) {
            return next(new AppError('Missing required fields', 400));
        }

        // Use callback pattern
        const callback = (valid: boolean, discount?: number, error?: string) => {
            if (valid) {
                res.status(200).json({
                    status: 'success',
                    message: 'Points redeemed',
                    data: {
                        pointsRedeemed: pointsToRedeem,
                        discountAmount: discount,
                    },
                });
            } else {
                res.status(400).json({
                    status: 'error',
                    message: error || 'Failed to redeem points',
                });
            }
        };

        await LoyaltyService.redeemPoints(userId, pointsToRedeem, orderId, callback);
    }
);

/**
 * Check point redemption (without actually redeeming)
 * POST /api/loyalty/check-redemption
 */
export const checkRedemption = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const userId = (req as any).user?._id;
        const { pointsToRedeem } = req.body;

        if (!userId) {
            return next(new AppError('Unauthorized', 401));
        }

        const account = await LoyaltyService.getLoyaltyAccount(userId);

        if (!account) {
            return res.status(400).json({
                status: 'error',
                valid: false,
                message: 'Loyalty account not found',
            });
        }

        const MIN_POINTS = 100;
        if (pointsToRedeem < MIN_POINTS) {
            return res.status(400).json({
                status: 'error',
                valid: false,
                message: `Minimum ${MIN_POINTS} points required`,
            });
        }

        if (account.points < pointsToRedeem) {
            return res.status(400).json({
                status: 'error',
                valid: false,
                message: `Insufficient points. You have ${account.points}`,
            });
        }

        const discount = (pointsToRedeem / 100) * 500; // 100 points = PKR 500

        res.status(200).json({
            status: 'success',
            valid: true,
            data: {
                pointsAvailable: account.points,
                pointsToRedeem,
                discountAmount: discount,
                remainingPoints: account.points - pointsToRedeem,
            },
        });
    }
);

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
