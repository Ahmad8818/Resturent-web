import { Types } from 'mongoose';
import OrderModel, { IOrder } from '../order/order.model';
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

type ReportBranch = { restaurantId: string; branchId: string };
type CostedOrder = Pick<IOrder, 'items' | 'costBreakdown' | 'totalCost'>;

function paidOrders(scope: ReportBranch, filters?: AnalyticsFilterOptions) {
    return {
        restaurantId: new Types.ObjectId(scope.restaurantId),
        branchId: new Types.ObjectId(scope.branchId),
        orderStatus: { $in: ['COMPLETED', 'DELIVERED'] },
        paymentStatus: 'paid',
        ...(filters?.orderType && { orderType: filters.orderType }),
        ...(filters?.fromDate || filters?.toDate ? { createdAt: {
            ...(filters.fromDate && { $gte: filters.fromDate }), ...(filters.toDate && { $lte: filters.toDate }),
        } } : {}),
    };
}

async function reportCosts(orders: CostedOrder[], scope: ReportBranch) {
    const ids = new Set(orders.flatMap(order => order.costBreakdown?.length ? [] :
        order.items.flatMap(item => item.menuItem && !item.isDeal ? [String(item.menuItem)] : [])));
    const products = ids.size ? await MenuItemModel.find({ ...scope, _id: { $in: [...ids] } }).select('costPrice').lean() : [];
    const prices = new Map(products.map(product => [String(product._id), product.costPrice]));
    return (order: CostedOrder) => {
        if (order.costBreakdown?.length) return order.costBreakdown.reduce((sum, line) => sum + line.costPrice * line.quantityUsed, 0);
        return order.items.reduce((sum, item) => sum + item.quantity *
            (item.isDeal ? item.dealUnitCost ?? 0 : prices.get(String(item.menuItem)) ?? 0), 0);
    };
}

export class AnalyticsService {
    
    /**
     * ENHANCED (May 22, 2026): Advanced filtering by orderType, date range
     * Supports multi-dimensional analytics for restaurant operations
     */
    static async getOverviewStats(scope: ReportBranch, filters?: AnalyticsFilterOptions) {
        const orders = await OrderModel.find(paidOrders(scope, filters)).select('+items.dealUnitCost').lean();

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

        const cost = await reportCosts(orders, scope);
        const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
        const totalCost = orders.reduce((sum, order) => sum + cost(order), 0);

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
    static async getChartData(scope: ReportBranch, filters?: AnalyticsFilterOptions) {
        const endDate = filters?.toDate ?? new Date();
        const startDate = new Date(filters?.fromDate ?? endDate);
        if (!filters?.fromDate) startDate.setDate(startDate.getDate() - 6);
        startDate.setHours(0, 0, 0, 0);

        const orders = await OrderModel.find(paidOrders(scope, { ...filters, fromDate: startDate, toDate: endDate }))
            .select('+items.dealUnitCost').lean();
        const cost = await reportCosts(orders, scope);

        // Group by local date (not UTC!)
        const chartMap = new Map<string, { revenue: number; cost: number; orders: number }>();

        orders.forEach(order => {
            // Use local date string (format: YYYY-MM-DD)
            const dateStr = order.createdAt.toLocaleDateString('en-CA');
            
            if (!chartMap.has(dateStr)) {
                chartMap.set(dateStr, { revenue: 0, cost: 0, orders: 0 });
            }

            const existing = chartMap.get(dateStr)!;
            existing.revenue += order.totalAmount;
            existing.orders++;

            existing.cost += cost(order);
        });

        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const chartData = [];
        for (const day = new Date(startDate); day <= endDate; day.setDate(day.getDate() + 1)) {
            const date = day.toLocaleDateString('en-CA');
            const { revenue, cost, orders } = chartMap.get(date) ?? { revenue: 0, cost: 0, orders: 0 };
            chartData.push({ name: dayNames[day.getDay()], date, revenue, cost, orders, profit: revenue - cost });
        }
        return chartData;
    }

    /**
     * NEW (May 22, 2026): Top Selling Products
     * Returns the most sold products based on quantity and revenue
     */
    static async getTopSellingProducts(scope: ReportBranch, filters?: AnalyticsFilterOptions, limit: number = 10) {
        // Aggregation pipeline for top products
        const results = await OrderModel.aggregate([
            { $match: paidOrders(scope, filters) },
            { $unwind: '$items' },  // ✅ Correct: unwind only for grouping, not counting
            {
                $group: {
                    _id: { $ifNull: ['$items.menuItem', '$items.dealId'] },
                    productName: { $first: '$items.name' },
                    totalSold: { $sum: '$items.quantity' },
                    totalRevenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } },
                    averagePrice: { $avg: '$items.price' },
                    orderCount: { $sum: 1 }
                }
            },
            { $match: { _id: { $ne: null } } },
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
    static async getOrderTypeBreakdown(scope: ReportBranch, filters?: AnalyticsFilterOptions) {
        const breakdown = await OrderModel.aggregate([
            { $match: paidOrders(scope, filters) },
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
}
