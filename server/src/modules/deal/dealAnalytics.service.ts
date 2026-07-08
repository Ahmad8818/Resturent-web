import { Types } from 'mongoose';
import DealModel from './deal.model';

export class DealAnalyticsService {
    static async getDealAnalytics(restaurantId: string) {
        const restId = new Types.ObjectId(restaurantId);

        // 1. Get overall metrics
        const overallMetrics = await DealModel.aggregate([
            { $match: { restaurantId: restId, isDeleted: false } },
            {
                $group: {
                    _id: null,
                    totalDeals: { $sum: 1 },
                    totalUsed: { $sum: '$totalUsed' },
                    totalOrders: { $sum: '$totalOrders' },
                    totalRevenue: { $sum: '$totalRevenue' },
                    totalCost: { $sum: '$totalCost' },
                    totalProfit: { $sum: '$totalProfit' }
                }
            }
        ]);

        // 2. Top Selling Deals (by usage/orders count)
        const topSellingDeals = await DealModel.find({ restaurantId: restId, isDeleted: false })
            .sort({ totalUsed: -1 })
            .limit(5)
            .select('name type sellingPrice totalUsed totalRevenue totalProfit')
            .exec();

        // 3. Branch Performance
        // Group by branchId. Since a deal has branchIds[], we need to unwind first.
        const branchPerformance = await DealModel.aggregate([
            { $match: { restaurantId: restId, isDeleted: false } },
            { $unwind: '$branchIds' },
            {
                $group: {
                    _id: '$branchIds',
                    dealsCount: { $sum: 1 },
                    totalUsed: { $sum: '$totalUsed' },
                    totalRevenue: { $sum: '$totalRevenue' },
                    totalProfit: { $sum: '$totalProfit' }
                }
            },
            {
                $lookup: {
                    from: 'branches', // collection name in mongodb
                    localField: '_id',
                    foreignField: '_id',
                    as: 'branchDetails'
                }
            },
            { $unwind: { path: '$branchDetails', preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    branchId: '$_id',
                    branchName: { $ifNull: ['$branchDetails.name', 'Unknown Branch'] },
                    dealsCount: 1,
                    totalUsed: 1,
                    totalRevenue: 1,
                    totalProfit: 1
                }
            },
            { $sort: { totalRevenue: -1 } }
        ]);

        const metrics = overallMetrics[0] || {
            totalDeals: 0,
            totalUsed: 0,
            totalOrders: 0,
            totalRevenue: 0,
            totalCost: 0,
            totalProfit: 0
        };

        return {
            overall: metrics,
            topSellingDeals,
            branchPerformance
        };
    }
}
