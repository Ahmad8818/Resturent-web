import { Types } from 'mongoose';
import OrderModel from '../order/order.model';
import MenuItemModel from '../product/product.model';

export interface AnalyticsFilterOptions {
    orderType?: 'dinein' | 'takeaway' | 'online';
    fromDate?: Date;
    toDate?: Date;
}

export interface TopProductData {
    productId: string;
    productName: string;
    totalSold: number;
    totalRevenue: number;
    averagePrice: number;
}

export class AnalyticsService {
    
    /**
     * ENHANCED (May 22, 2026): Advanced filtering by orderType, date range
     * Supports multi-dimensional analytics for restaurant operations
     */
    static async getOverviewStats(branchId: string, filters?: AnalyticsFilterOptions) {
        // Build query with filters
        const query: any = {
            branchId: new Types.ObjectId(branchId),
            orderStatus: { $in: ['COMPLETED', 'DELIVERED'] },
            paymentStatus: 'paid' // ✅ CRITICAL: Only count paid orders!
        };

        // Add orderType filter if specified
        if (filters?.orderType) {
            query.orderType = filters.orderType;
        }

        // Add date range filter if specified
        if (filters?.fromDate || filters?.toDate) {
            query.createdAt = {};
            if (filters.fromDate) {
                query.createdAt.$gte = filters.fromDate;
            }
            if (filters.toDate) {
                query.createdAt.$lte = filters.toDate;
            }
        }

        const orders = await OrderModel.find(query).lean();

        if (!orders.length) {
            return {
                totalRevenue: 0,
                totalCost: 0,
                totalProfit: 0,
                profitMargin: 0,
                totalOrders: 0,
                completedOrdersCount: 0
            };
        }

        // Get all menu item IDs from orders
        const menuItemIds = new Set<string>();
        orders.forEach(order => {
            order.items.forEach(item => {
                menuItemIds.add(item.menuItem.toString());
            });
        });

        // Fetch all menu items with their cost prices (batch query = efficient)
        const menuItems = await MenuItemModel.find({
            _id: { $in: Array.from(menuItemIds) }
        }).select('_id costPrice').lean();

        // Create a map for O(1) cost lookups
        const costMap = new Map(menuItems.map(m => [m._id.toString(), m.costPrice || 0]));

        // Calculate totals
        let totalRevenue = 0;
        let totalCost = 0;

        orders.forEach(order => {
            totalRevenue += order.totalAmount;
            
            let orderCost = 0;
            order.items.forEach(item => {
                const costPrice = costMap.get(item.menuItem.toString()) || 0;
                orderCost += item.quantity * costPrice;
            });
            totalCost += orderCost;
        });

        const totalProfit = totalRevenue - totalCost;
        const profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

        return {
            totalRevenue,
            totalCost,
            totalProfit,
            profitMargin,
            totalOrders: orders.length,
            completedOrdersCount: orders.length
        };
    }

    /**
     * ENHANCED (May 22, 2026): Advanced filtering with orderType and date range
     * Groups chart data by day and supports filtering
     */
    static async getChartData(branchId: string, filters?: AnalyticsFilterOptions) {
        // Determine date range
        let startDate = new Date();
        startDate.setDate(startDate.getDate() - 6);
        startDate.setHours(0, 0, 0, 0);

        // Override if custom date range provided
        if (filters?.fromDate) {
            startDate = new Date(filters.fromDate);
            startDate.setHours(0, 0, 0, 0);
        }

        const endDate = filters?.toDate || new Date();

        // Build query with filters
        const query: any = {
            branchId: new Types.ObjectId(branchId),
            orderStatus: { $in: ['COMPLETED', 'DELIVERED'] },
            paymentStatus: 'paid', // ✅ Only paid orders!
            createdAt: { $gte: startDate, $lte: endDate }
        };

        // Add orderType filter if specified
        if (filters?.orderType) {
            query.orderType = filters.orderType;
        }

        const orders = await OrderModel.find(query).lean();

        if (!orders.length) {
            return this.generateEmptyChartData();
        }

        // Get menu items for cost lookup
        const menuItemIds = new Set<string>();
        orders.forEach(order => {
            order.items.forEach(item => {
                menuItemIds.add(item.menuItem.toString());
            });
        });

        const menuItems = await MenuItemModel.find({
            _id: { $in: Array.from(menuItemIds) }
        }).select('_id costPrice').lean();

        const costMap = new Map(menuItems.map(m => [m._id.toString(), m.costPrice || 0]));

        // Group by local date (not UTC!)
        const chartMap = new Map<string, { revenue: number; cost: number }>();

        orders.forEach(order => {
            // Use local date string (format: YYYY-MM-DD)
            const dateStr = order.createdAt.toLocaleDateString('en-CA');
            
            if (!chartMap.has(dateStr)) {
                chartMap.set(dateStr, { revenue: 0, cost: 0 });
            }

            const existing = chartMap.get(dateStr)!;
            existing.revenue += order.totalAmount;

            let orderCost = 0;
            order.items.forEach(item => {
                const costPrice = costMap.get(item.menuItem.toString()) || 0;
                orderCost += item.quantity * costPrice;
            });
            existing.cost += orderCost;
        });

        // Generate chart data for the requested date range
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const chartData = [];

        // For default 7-day range (last 6 days + today)
        if (!filters?.fromDate && !filters?.toDate) {
            for (let i = 6; i >= 0; i--) {
                const d = new Date();
                d.setDate(d.getDate() - i);
                const dateStr = d.toLocaleDateString('en-CA');  // ✅ Local timezone
                const dayName = dayNames[d.getDay()];

                const data = chartMap.get(dateStr) || { revenue: 0, cost: 0 };

                chartData.push({
                    name: dayName,
                    date: dateStr,
                    revenue: data.revenue,
                    cost: data.cost,
                    profit: data.revenue - data.cost
                });
            }
        } else {
            // For custom date ranges, generate all days in range
            const dayCount = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
            for (let i = 0; i < dayCount; i++) {
                const d = new Date(startDate);
                d.setDate(d.getDate() + i);
                const dateStr = d.toLocaleDateString('en-CA');  // ✅ Local timezone
                const dayName = dayNames[d.getDay()];

                const data = chartMap.get(dateStr) || { revenue: 0, cost: 0 };

                chartData.push({
                    name: dayName,
                    date: dateStr,
                    revenue: data.revenue,
                    cost: data.cost,
                    profit: data.revenue - data.cost
                });
            }
        }

        return chartData;
    }

    /**
     * NEW (May 22, 2026): Top Selling Products
     * Returns the most sold products based on quantity and revenue
     */
    static async getTopSellingProducts(branchId: string, filters?: AnalyticsFilterOptions, limit: number = 10) {
        // Build query with filters
        const query: any = {
            branchId: new Types.ObjectId(branchId),
            orderStatus: { $in: ['COMPLETED', 'DELIVERED'] },
            paymentStatus: 'paid' // ✅ Only count paid orders!
        };

        // Add orderType filter if specified
        if (filters?.orderType) {
            query.orderType = filters.orderType;
        }

        // Add date range filter if specified
        if (filters?.fromDate || filters?.toDate) {
            query.createdAt = {};
            if (filters.fromDate) {
                query.createdAt.$gte = filters.fromDate;
            }
            if (filters.toDate) {
                query.createdAt.$lte = filters.toDate;
            }
        }

        // Aggregation pipeline for top products
        const results = await OrderModel.aggregate([
            { $match: query },
            { $unwind: '$items' },  // ✅ Correct: unwind only for grouping, not counting
            {
                $group: {
                    _id: '$items.menuItem',
                    productName: { $first: '$items.name' },
                    totalSold: { $sum: '$items.quantity' },
                    totalRevenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } },
                    averagePrice: { $avg: '$items.price' },
                    orderCount: { $sum: 1 }
                }
            },
            { $sort: { totalSold: -1 } },  // Sort by quantity sold (most important)
            { $limit: limit }
        ]);

        // Map results to proper format
        const topProducts: TopProductData[] = results.map(r => ({
            productId: r._id.toString(),
            productName: r.productName,
            totalSold: r.totalSold,
            totalRevenue: Math.round(r.totalRevenue * 100) / 100,
            averagePrice: Math.round(r.averagePrice * 100) / 100
        }));

        return topProducts;
    }

    /**
     * Get analytics breakdown by orderType
     */
    static async getOrderTypeBreakdown(branchId: string, filters?: AnalyticsFilterOptions) {
        const query: any = {
            branchId: new Types.ObjectId(branchId),
            orderStatus: { $in: ['COMPLETED', 'DELIVERED'] },
            paymentStatus: 'paid'
        };

        if (filters?.fromDate || filters?.toDate) {
            query.createdAt = {};
            if (filters.fromDate) {
                query.createdAt.$gte = filters.fromDate;
            }
            if (filters.toDate) {
                query.createdAt.$lte = filters.toDate;
            }
        }

        const breakdown = await OrderModel.aggregate([
            { $match: query },
            {
                $group: {
                    _id: '$orderType',
                    totalOrders: { $sum: 1 },
                    totalRevenue: { $sum: '$totalAmount' },
                    averageOrderValue: { $avg: '$totalAmount' }
                }
            },
            { $sort: { totalRevenue: -1 } }
        ]);

        return breakdown.map(b => ({
            orderType: b._id || 'unknown',
            totalOrders: b.totalOrders,
            totalRevenue: Math.round(b.totalRevenue * 100) / 100,
            averageOrderValue: Math.round(b.averageOrderValue * 100) / 100
        }));
    }

    private static generateEmptyChartData() {
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const chartData = [];

        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toLocaleDateString('en-CA');
            const dayName = dayNames[d.getDay()];

            chartData.push({
                name: dayName,
                date: dateStr,
                revenue: 0,
                cost: 0,
                profit: 0
            });
        }

        return chartData;
    }
}
