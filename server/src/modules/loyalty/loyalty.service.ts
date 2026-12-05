import { ClientSession, Types } from 'mongoose';
import LoyaltyModel, { ILoyaltyProgram, LoyaltyTier } from './loyalty.model';
import User from '../../models/User';
import Order, { IOrder } from '../order/order.model';
import { runTransactionWithRetry } from '../../utils/transaction';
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

export interface LoyaltyMemberScope { restaurantId: string; branchId: string; userId: string }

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
    static async getOrCreateLoyaltyAccount(scope: LoyaltyMemberScope, session?: ClientSession) {
        const account = await LoyaltyModel.findOneAndUpdate(scope, { $setOnInsert: scope },
            { upsert: true, new: true, setDefaultsOnInsert: true, session });
        if (!account.isActive) throw new AppError('Loyalty account is inactive.', 403);
        return account;
    }

    static async addPointsFromOrder(scope: LoyaltyMemberScope, orderId: string, session: ClientSession) {
        const orderScope = { _id: orderId, restaurantId: scope.restaurantId, branchId: scope.branchId,
            user: scope.userId, paymentStatus: 'paid', orderStatus: 'COMPLETED' };
        const order = await Order.findOne(orderScope).select('totalAmount loyaltyPointsEarned').session(session);
        if (!order) throw new AppError('Completed paid order not found.', 404);
        if (order.loyaltyPointsEarned !== undefined) return 0;
        const account = await LoyaltyModel.findOne({ ...scope, isActive: true }).session(session);
        if (!account) return 0;
        const earned = Math.floor(Math.floor(order.totalAmount / this.POINTS_PER_PKR) * account.tierMultiplier);
        const claimed = await Order.updateOne({ ...orderScope, loyaltyPointsEarned: null },
            { $set: { loyaltyPointsEarned: earned } }, { session });
        if (!claimed.modifiedCount) return 0;
        account.totalSpent += order.totalAmount;
        account.orderCount++;
        account.points += earned;
        account.totalPointsEarned += earned;
        account.lastPointEarned = new Date();
        this.upgradeTierIfNeeded(account);
        await account.save({ session });
        return earned;
    }

    private static discount(points: number) {
        if (!Number.isSafeInteger(points) || points < this.REDEMPTION_RATE ||
            !Number.isSafeInteger(points * this.DISCOUNT_PER_POINTS)) throw new AppError('Enter at least 100 whole points.', 400);
        return points * (this.DISCOUNT_PER_POINTS / this.REDEMPTION_RATE);
    }

    static async checkRedemption(scope: LoyaltyMemberScope, pointsToRedeem: number) {
        const discountAmount = this.discount(pointsToRedeem);
        const account = await LoyaltyModel.findOne({ ...scope, isActive: true }).select('points').lean();
        if (!account || account.points < pointsToRedeem) throw new AppError('Insufficient loyalty points.', 400);
        return { pointsAvailable: account.points, pointsToRedeem, discountAmount, remainingPoints: account.points - pointsToRedeem };
    }

    static async redeemPoints(scope: LoyaltyMemberScope, points: number, orderId: string) {
        const discountAmount = this.discount(points);
        if (typeof orderId !== 'string' || !/^[a-f0-9]{24}$/i.test(orderId)) throw new AppError('Invalid order ID.', 400);
        return runTransactionWithRetry(async session => {
            const order = await Order.findOne({ _id: orderId, restaurantId: scope.restaurantId, branchId: scope.branchId,
                user: scope.userId }).select('totalAmount paymentStatus orderStatus paymentMethod currency customerPricing loyaltyPointsRedeemed').session(session);
            if (!order) throw new AppError('Order not found.', 404);
            const account = await LoyaltyModel.findOne({ ...scope, isActive: true }).session(session);
            if (!account) throw new AppError('Loyalty account not found.', 400);
            const previous = account.redeemHistory.find(row => row.orderId.equals(order._id));
            if (previous) {
                if (previous.reversedAt || order.loyaltyPointsRedeemed !== previous.pointsUsed)
                    throw new AppError('Order has no active matched redemption.', 409);
                if (previous.pointsUsed !== points) throw new AppError('Order already has a different redemption.', 409);
                return { pointsRedeemed: points, discountAmount: previous.discountAmount };
            }
            // Post-order redemption is possible while the cash amount is still open. Provider amounts and FX quotes are locked.
            if (order.orderStatus !== 'CREATED' || order.paymentStatus !== 'pending' || order.paymentMethod !== 'COD' ||
                order.customerPricing || (order.currency ?? 'PKR') !== 'PKR' || order.loyaltyPointsRedeemed)
                throw new AppError('This order no longer has an adjustable PKR cash total.', 409);
            if (discountAmount > order.totalAmount) throw new AppError('Discount exceeds the order total.', 400);
            if (account.points < points) throw new AppError('Insufficient loyalty points.', 400);
            const applied = await Order.updateOne({ _id: order._id, restaurantId: scope.restaurantId, branchId: scope.branchId,
                user: scope.userId, orderStatus: 'CREATED', paymentStatus: 'pending', paymentMethod: 'COD',
                totalAmount: order.totalAmount, loyaltyPointsRedeemed: null },
                { $set: { loyaltyPointsRedeemed: points, loyaltyDiscountAmount: discountAmount }, $inc: { discountAmount, totalAmount: -discountAmount } }, { session });
            if (!applied.modifiedCount) throw new AppError('Order changed during redemption.', 409);
            account.points -= points;
            account.pointsRedeemed += points;
            account.lastRedeemDate = new Date();
            account.redeemHistory.push({ orderId: order._id, pointsUsed: points, discountAmount, date: account.lastRedeemDate });
            await account.save({ session });
            return { pointsRedeemed: points, discountAmount };
        });
    }

    static async reverseCancelledRedemption(order: IOrder, session: ClientSession) {
        if (!order.loyaltyPointsRedeemed) return;
        const account = await LoyaltyModel.findOne({ restaurantId: order.restaurantId, branchId: order.branchId,
            userId: order.user, 'redeemHistory.orderId': order._id }).session(session);
        const entry = account?.redeemHistory.find(row => row.orderId.equals(order._id));
        if (!account || !entry || entry.reversedAt || entry.pointsUsed !== order.loyaltyPointsRedeemed)
            throw new AppError('Loyalty redemption needs reconciliation.', 409);
        entry.reversedAt = new Date();
        account.points += entry.pointsUsed;
        account.pointsRedeemed -= entry.pointsUsed;
        order.totalAmount += entry.discountAmount;
        order.discountAmount = (order.discountAmount ?? 0) - entry.discountAmount;
        order.loyaltyPointsRedeemed = undefined;
        order.loyaltyDiscountAmount = undefined;
        await account.save({ session });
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
    private static dashboardMembers(restaurantId: string, branchIds: string[]) {
        const tenant = new Types.ObjectId(restaurantId);
        return [
            { $match: { restaurantId: tenant, branchId: { $in: branchIds.map(id => new Types.ObjectId(id)) }, isActive: true } },
            { $lookup: { from: User.collection.name, localField: 'userId', foreignField: '_id',
                pipeline: [{ $match: { role: 'user', restaurantId: { $in: [tenant, null] } } },
                    { $project: { name: 1, 'avatar.url': 1 } }], as: 'member' } },
            { $unwind: '$member' },
            { $sort: { totalSpent: -1 as const, _id: 1 as const } },
            { $group: { _id: '$userId', userId: { $first: '$member' }, tier: { $first: '$tier' },
                totalSpent: { $sum: '$totalSpent' }, orderCount: { $sum: '$orderCount' }, points: { $sum: '$points' },
                totalPointsEarned: { $sum: '$totalPointsEarned' }, pointsRedeemed: { $sum: '$pointsRedeemed' } } },
        ];
    }

    static async getLeaderboard(restaurantId: string, branchIds: string[], limit: number) {
        return LoyaltyModel.aggregate([...this.dashboardMembers(restaurantId, branchIds),
            { $sort: { totalSpent: -1, _id: 1 } }, { $limit: limit }, { $unset: ['totalPointsEarned', 'pointsRedeemed'] }]);
    }

    static async getLoyaltyStats(restaurantId: string, branchIds: string[]) {
        const stats = await LoyaltyModel.aggregate([
            ...this.dashboardMembers(restaurantId, branchIds),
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
