import LoyaltyModel, { ILoyaltyProgram, LoyaltyTier } from './loyalty.model';
import AppError from '../../utils/AppError';

/**
 * LOYALTY PROGRAM RULES:
 * - 1 point per PKR 10 spent (only for PAID orders)
 * - Points multiplier based on tier:
 *   - BRONZE (0-50,000 PKR): 1.0x (1 point per PKR 10)
 *   - SILVER (50,001-150,000 PKR): 1.5x (1.5 points per PKR 10)
 *   - GOLD (150,001-300,000 PKR): 2.0x (2 points per PKR 10)
 *   - PLATINUM (300,000+ PKR): 2.0x (2 points per PKR 10)
 *
 * REDEMPTION:
 * - 100 points = PKR 500 discount
 * - Min redemption: 100 points (PKR 500)
 */

export class LoyaltyService {
    // Configuration
    private static readonly POINTS_PER_PKR = 10; // 1 point per 10 PKR
    private static readonly REDEMPTION_RATE = 100; // 100 points = PKR 500
    private static readonly DISCOUNT_PER_POINTS = 500; // PKR 500 per 100 points

    // Tier thresholds (based on totalSpent)
    private static readonly TIER_THRESHOLDS = {
        BRONZE: 0,
        SILVER: 50000,
        GOLD: 150000,
        PLATINUM: 300000,
    };

    /**
     * Get or create loyalty account for user
     */
    static async getOrCreateLoyaltyAccount(
        userId: string,
        branchId: string
    ): Promise<ILoyaltyProgram> {
        let account = await LoyaltyModel.findOne({ userId });

        if (!account) {
            account = await LoyaltyModel.create({
                userId,
                branchId,
                points: 0,
                tier: 'BRONZE',
                tierMultiplier: 1.0,
            });
        }

        return account;
    }

    /**
     * Add points from order (only for PAID orders)
     */
    static async addPointsFromOrder(
        userId: string,
        amount: number,
        orderAmount: number,
        orderId: string,
        branchId: string,
        callback?: (status: string, points: number, message: string) => void
    ): Promise<number> {
        try {
            const account = await this.getOrCreateLoyaltyAccount(userId, branchId);

            // Calculate base points (1 point per 10 PKR)
            const basePoints = Math.floor(amount / this.POINTS_PER_PKR);

            // Apply tier multiplier
            const earnedPoints = Math.floor(basePoints * account.tierMultiplier);

            // Update loyalty account
            account.points += earnedPoints;
            account.totalPointsEarned += earnedPoints;
            account.totalSpent += amount;
            account.orderCount += 1;
            account.lastPointEarned = new Date();

            // Check if tier should be upgraded
            this.upgradeTierIfNeeded(account);

            await account.save();

            if (callback) {
                callback('points_added', earnedPoints, `Earned ${earnedPoints} points`);
            }

            return earnedPoints;
        } catch (error) {
            console.error('Failed to add loyalty points:', error);
            if (callback) {
                callback('error', 0, error instanceof Error ? error.message : 'Unknown error');
            }
            return 0;
        }
    }

    /**
     * Redeem points for discount
     */
    static async redeemPoints(
        userId: string,
        pointsToRedeem: number,
        orderId: string,
        callback?: (valid: boolean, discount?: number, error?: string) => void
    ): Promise<{ valid: boolean; discount?: number; error?: string }> {
        try {
            const account = await LoyaltyModel.findOne({ userId });

            if (!account) {
                const error = 'Loyalty account not found';
                if (callback) callback(false, undefined, error);
                return { valid: false, error };
            }

            if (pointsToRedeem < this.REDEMPTION_RATE) {
                const error = `Minimum ${this.REDEMPTION_RATE} points required (${pointsToRedeem} entered)`;
                if (callback) callback(false, undefined, error);
                return { valid: false, error };
            }

            if (account.points < pointsToRedeem) {
                const error = `Insufficient points. You have ${account.points}, need ${pointsToRedeem}`;
                if (callback) callback(false, undefined, error);
                return { valid: false, error };
            }

            // Calculate discount
            const discountAmount =
                (pointsToRedeem / this.REDEMPTION_RATE) * this.DISCOUNT_PER_POINTS;

            // Deduct points
            account.points -= pointsToRedeem;
            account.pointsRedeemed += pointsToRedeem;
            account.lastRedeemDate = new Date();

            // Add to redemption history
            account.redeemHistory.push({
                orderId: require('mongoose').Types.ObjectId(orderId),
                pointsUsed: pointsToRedeem,
                discountAmount,
                date: new Date(),
            });

            await account.save();

            if (callback) {
                callback(true, discountAmount, `Redeemed ${pointsToRedeem} points for PKR ${discountAmount}`);
            }

            return { valid: true, discount: discountAmount };
        } catch (error) {
            const errorMsg = error instanceof Error ? error.message : 'Unknown error';
            if (callback) callback(false, undefined, errorMsg);
            return { valid: false, error: errorMsg };
        }
    }

    /**
     * Get loyalty account info
     */
    static async getLoyaltyAccount(userId: string): Promise<ILoyaltyProgram | null> {
        return LoyaltyModel.findOne({ userId });
    }

    /**
     * Get tier info and benefits
     */
    static getTierBenefits(
        tier: LoyaltyTier
    ): {
        tier: LoyaltyTier;
        multiplier: number;
        benefits: string[];
    } {
        const benefits: Record<LoyaltyTier, string[]> = {
            BRONZE: ['1x points on every order', 'Birthday bonus'],
            SILVER: [
                '1.5x points on every order',
                '10% off special items',
                'Free delivery once a month',
            ],
            GOLD: [
                '2x points on every order',
                '15% off special items',
                'Free delivery every order',
                'Priority customer support',
            ],
            PLATINUM: [
                '2x points on every order',
                '20% off special items',
                'Free delivery every order',
                'VIP customer support',
                'Exclusive menu items',
            ],
        };

        const multipliers: Record<LoyaltyTier, number> = {
            BRONZE: 1.0,
            SILVER: 1.5,
            GOLD: 2.0,
            PLATINUM: 2.0,
        };

        return {
            tier,
            multiplier: multipliers[tier],
            benefits: benefits[tier],
        };
    }

    /**
     * Upgrade tier if spent amount qualifies
     */
    private static upgradeTierIfNeeded(account: ILoyaltyProgram): void {
        let newTier: LoyaltyTier = 'BRONZE';
        let newMultiplier = 1.0;

        if (account.totalSpent >= this.TIER_THRESHOLDS.PLATINUM) {
            newTier = 'PLATINUM';
            newMultiplier = 2.0;
        } else if (account.totalSpent >= this.TIER_THRESHOLDS.GOLD) {
            newTier = 'GOLD';
            newMultiplier = 2.0;
        } else if (account.totalSpent >= this.TIER_THRESHOLDS.SILVER) {
            newTier = 'SILVER';
            newMultiplier = 1.5;
        }

        if (newTier !== account.tier) {
            account.tier = newTier;
            account.tierMultiplier = newMultiplier;
            console.log(`User ${account.userId} upgraded to ${newTier} tier`);
        }
    }

    /**
     * Get leaderboard (top spenders)
     */
    static async getLeaderboard(
        branchId: string,
        limit: number = 10
    ): Promise<any[]> {
        return LoyaltyModel.find({ branchId, isActive: true })
            .select('userId totalSpent tier orderCount points')
            .populate('userId', 'name avatar')
            .sort({ totalSpent: -1 })
            .limit(limit)
            .lean();
    }

    /**
     * Get loyalty statistics for dashboard
     */
    static async getLoyaltyStats(branchId: string): Promise<{
        totalMembers: number;
        bronzeMembers: number;
        silverMembers: number;
        goldMembers: number;
        platinumMembers: number;
        totalPointsIssued: number;
        totalPointsRedeemed: number;
    }> {
        const stats = await LoyaltyModel.aggregate([
            { $match: { branchId: require('mongoose').Types.ObjectId(branchId) } },
            {
                $group: {
                    _id: null,
                    totalMembers: { $sum: 1 },
                    bronzeMembers: {
                        $sum: { $cond: [{ $eq: ['$tier', 'BRONZE'] }, 1, 0] },
                    },
                    silverMembers: {
                        $sum: { $cond: [{ $eq: ['$tier', 'SILVER'] }, 1, 0] },
                    },
                    goldMembers: { $sum: { $cond: [{ $eq: ['$tier', 'GOLD'] }, 1, 0] } },
                    platinumMembers: {
                        $sum: { $cond: [{ $eq: ['$tier', 'PLATINUM'] }, 1, 0] },
                    },
                    totalPointsIssued: { $sum: '$totalPointsEarned' },
                    totalPointsRedeemed: { $sum: '$pointsRedeemed' },
                },
            },
        ]);

        if (stats.length === 0) {
            return {
                totalMembers: 0,
                bronzeMembers: 0,
                silverMembers: 0,
                goldMembers: 0,
                platinumMembers: 0,
                totalPointsIssued: 0,
                totalPointsRedeemed: 0,
            };
        }

        return stats[0];
    }
}

export default LoyaltyService;
