// import { Types } from 'mongoose';
// import OrderModel from '../order/order.model';
// import AuditLogModel from '../../models/AuditLog';
// import MenuItemModel from '../product/product.model';
// import VoidRefundLogModel from '../../models/VoidRefundLog';
// import CashDrawerShiftModel from '../../models/CashDrawerShift';
// import WasteLogModel from '../../models/WasteLog';
// import InventoryItemModel from '../inventory/inventory.model';

// export interface ReportFilters {
//     fromDate?: Date;
//     toDate?: Date;
//     orderType?: 'dinein' | 'takeaway' | 'online';
//     paymentMethod?: 'COD' | 'STRIPE' | 'BANK';
//     branchId?: string;
// }

// export class ReportsService {
    
//     private static buildBaseMatchQuery(branchId: string, filters: ReportFilters, requirePaid: boolean = true) {
//         const query: any = {
//             branchId: new Types.ObjectId(branchId)
//         };

//         if (requirePaid) {
//             query.orderStatus = 'COMPLETED';
//             query.paymentStatus = 'paid';
//         }

//         if (filters.orderType) {
//             query.orderType = filters.orderType;
//         }

//         if (filters.paymentMethod) {
//             query.paymentMethod = filters.paymentMethod;
//         }

//         if (filters.fromDate || filters.toDate) {
//             query.createdAt = {};
//             if (filters.fromDate) {
//                 query.createdAt.$gte = filters.fromDate;
//             }
//             if (filters.toDate) {
//                 query.createdAt.$lte = filters.toDate;
//             }
//         }

//         return query;
//     }

//     /**
//      * Sales Report Aggregation
//      */
//     static async getSalesReport(branchId: string, filters: ReportFilters) {
//         const matchQuery = this.buildBaseMatchQuery(branchId, filters, true);

//         const salesStats = await OrderModel.aggregate([
//             { $match: matchQuery },
//             {
//                 $group: {
//                     _id: null,
//                     totalSales: { $sum: '$totalAmount' },
//                     subTotal: { $sum: '$subTotal' },
//                     tax: { $sum: '$tax' },
//                     deliveryFee: { $sum: '$deliveryFee' },
//                     discountAmount: { $sum: '$discountAmount' },
//                     totalCost: { $sum: '$totalCost' },
//                     profit: { $sum: '$profit' },
//                     orderCount: { $sum: 1 }
//                 }
//             }
//         ]);

//         const salesTrend = await OrderModel.aggregate([
//             { $match: matchQuery },
//             {
//                 $group: {
//                     _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
//                     revenue: { $sum: '$totalAmount' },
//                     orders: { $sum: 1 }
//                 }
//             },
//             { $sort: { _id: 1 } },
//             {
//                 $project: {
//                     _id: 0,
//                     date: '$_id',
//                     revenue: 1,
//                     orders: 1
//                 }
//             }
//         ]);

//         const summary = salesStats[0] || {
//             totalSales: 0,
//             subTotal: 0,
//             tax: 0,
//             deliveryFee: 0,
//             discountAmount: 0,
//             totalCost: 0,
//             profit: 0,
//             orderCount: 0
//         };

//         return {
//             summary,
//             trend: salesTrend
//         };
//     }

//     /**
//      * Product Metrics / Cost of Goods Sold (COGS) Report
//      */
//     static async getProductReport(branchId: string, filters: ReportFilters) {
//         const matchQuery = this.buildBaseMatchQuery(branchId, filters, true);

//         const productAgg = await OrderModel.aggregate([
//             { $match: matchQuery },
//             {
//                 $facet: {
//                     sales: [
//                         { $unwind: '$items' },
//                         {
//                             $group: {
//                                 _id: '$items.menuItem',
//                                 productName: { $first: '$items.name' },
//                                 quantitySold: { $sum: '$items.quantity' },
//                                 revenueGenerated: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
//                             }
//                         }
//                     ],
//                     costs: [
//                         { $unwind: '$costBreakdown' },
//                         {
//                             $group: {
//                                 _id: '$costBreakdown.menuItemId',
//                                 costConsumed: { $sum: { $multiply: ['$costBreakdown.quantityUsed', '$costBreakdown.costPrice'] } }
//                             }
//                         }
//                     ]
//                 }
//             }
//         ]);

//         const sales = productAgg[0]?.sales || [];
//         const costs = productAgg[0]?.costs || [];
//         const costMap = new Map(costs.map((c: any) => [c._id?.toString(), c.costConsumed || 0]));

//         const results = sales.map((p: any) => {
//             const cogs = costMap.get(p._id.toString()) || 0;
//             const profit = p.revenueGenerated - cogs;
//             return {
//                 productId: p._id.toString(),
//                 productName: p.productName,
//                 quantitySold: p.quantitySold,
//                 revenueGenerated: Math.round(p.revenueGenerated * 100) / 100,
//                 cogs: Math.round(cogs * 100) / 100,
//                 netProfit: Math.round(profit * 100) / 100
//             };
//         });

//         return results;
//     }

//     /**
//      * Payment Methods Split Report
//      */
//     static async getPaymentReport(branchId: string, filters: ReportFilters) {
//         const matchQuery = this.buildBaseMatchQuery(branchId, filters, true);

//         const breakdown = await OrderModel.aggregate([
//             { $match: matchQuery },
//             {
//                 $group: {
//                     _id: '$paymentMethod',
//                     totalAmount: { $sum: '$totalAmount' },
//                     orderCount: { $sum: 1 }
//                 }
//             },
//             {
//                 $project: {
//                     _id: 0,
//                     paymentMethod: '$_id',
//                     totalAmount: 1,
//                     orderCount: 1
//                 }
//             }
//         ]);

//         return breakdown;
//     }

//     /**
//      * Priority 2: Employee Financial Report (Server Performance)
//      */
//     static async getEmployeeFinancialReport(branchId: string, filters: ReportFilters) {
//         const matchQuery = this.buildBaseMatchQuery(branchId, filters, true);

//         const employeeAgg = await OrderModel.aggregate([
//             { $match: matchQuery },
//             {
//                 $group: {
//                     _id: '$createdBy',
//                     openedChecks: { $sum: 1 },
//                     itemsSold: { $sum: { $size: '$items' } },
//                     totalSales: { $sum: '$totalAmount' },
//                     discountsGiven: { $sum: '$discountAmount' },
//                     cashTenders: {
//                         $sum: { $cond: [{ $eq: ['$paymentMethod', 'COD'] }, '$totalAmount', 0] }
//                     },
//                     cardTenders: {
//                         $sum: { $cond: [{ $in: ['$paymentMethod', ['STRIPE', 'BANK']] }, '$totalAmount', 0] }
//                     }
//                 }
//             },
//             { $sort: { totalSales: -1 } }
//         ]);

//         // We populate the employee details (name, email, role)
//         const populatedEmployeeStats = await OrderModel.populate(employeeAgg, {
//             path: '_id',
//             select: 'name email role'
//         });

//         return populatedEmployeeStats.map((stat: any) => ({
//             employee: stat._id,
//             openedChecks: stat.openedChecks,
//             itemsSold: stat.itemsSold,
//             totalSales: Math.round(stat.totalSales * 100) / 100,
//             discountsGiven: Math.round(stat.discountsGiven * 100) / 100,
//             tenders: {
//                 cash: Math.round(stat.cashTenders * 100) / 100,
//                 card: Math.round(stat.cardTenders * 100) / 100
//             }
//         }));
//     }

//     /**
//      * Priority 2: Order Type Analysis (Channel Sales & Commissions)
//      */
//     static async getOrderTypeAnalysis(branchId: string, filters: ReportFilters) {
//         const matchQuery = this.buildBaseMatchQuery(branchId, filters, true);

//         const channelAgg = await OrderModel.aggregate([
//             { $match: matchQuery },
//             {
//                 $group: {
//                     _id: '$orderType',
//                     orderCount: { $sum: 1 },
//                     netSales: { $sum: '$totalAmount' },
//                     deliveryFees: { $sum: '$deliveryFee' },
//                     // Assuming a standard 15% commission rate for online platforms (e.g., UberEats, Foodpanda)
//                     estimatedCommissions: {
//                         $sum: {
//                             $cond: [
//                                 { $eq: ['$orderType', 'online'] },
//                                 { $multiply: ['$totalAmount', 0.15] },
//                                 0
//                             ]
//                         }
//                     }
//                 }
//             }
//         ]);

//         return channelAgg.map(channel => ({
//             channel: channel._id,
//             orderCount: channel.orderCount,
//             netSales: Math.round(channel.netSales * 100) / 100,
//             deliveryFees: Math.round(channel.deliveryFees * 100) / 100,
//             estimatedCommissions: Math.round(channel.estimatedCommissions * 100) / 100
//         }));
//     }

//     /**
//      * Priority 3: Inventory Waste & Shrinkage Report
//      */
//     static async getWasteReport(branchId: string, filters: ReportFilters) {
//         const matchQuery: any = { branchId: new Types.ObjectId(branchId) };
//         if (filters.fromDate || filters.toDate) {
//             matchQuery.timestamp = {};
//             if (filters.fromDate) matchQuery.timestamp.$gte = filters.fromDate;
//             if (filters.toDate) matchQuery.timestamp.$lte = filters.toDate;
//         }

//         const reasonAgg = await WasteLogModel.aggregate([
//             { $match: matchQuery },
//             {
//                 $group: {
//                     _id: '$reason',
//                     totalCostLoss: { $sum: '$costLoss' },
//                     count: { $sum: 1 }
//                 }
//             }
//         ]);

//         const itemAgg = await WasteLogModel.aggregate([
//             { $match: matchQuery },
//             {
//                 $group: {
//                     _id: '$inventoryItem',
//                     totalWasted: { $sum: '$quantity' },
//                     totalCostLoss: { $sum: '$costLoss' },
//                     unit: { $first: '$unit' }
//                 }
//             },
//             { $sort: { totalCostLoss: -1 } },
//             { $limit: 10 }
//         ]);

//         const populatedItemStats = await WasteLogModel.populate(itemAgg, {
//             path: '_id',
//             select: 'name sku'
//         });

//         const timeline = await WasteLogModel.aggregate([
//             { $match: matchQuery },
//             {
//                 $group: {
//                     _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
//                     dailyLoss: { $sum: '$costLoss' }
//                 }
//             },
//             { $sort: { _id: 1 } }
//         ]);

//         return {
//             reasonBreakdown: reasonAgg.map(r => ({
//                 reason: r._id,
//                 totalCostLoss: Math.round(r.totalCostLoss * 100) / 100,
//                 count: r.count
//             })),
//             topWastedItems: populatedItemStats.map((item: any) => ({
//                 inventoryItem: item._id,
//                 totalWasted: item.totalWasted,
//                 totalCostLoss: Math.round(item.totalCostLoss * 100) / 100,
//                 unit: item.unit
//             })),
//             timeline: timeline.map(t => ({
//                 date: t._id,
//                 dailyLoss: Math.round(t.dailyLoss * 100) / 100
//             }))
//         };
//     }

//     /**
//      * Priority 3: Par Level Alerts (Low Stock)
//      */
//     static async getParLevelAlerts(branchId: string) {
//         // Find items where available quantity is at or below the minimum threshold
//         const lowStockItems = await InventoryItemModel.find({
//             branchId: new Types.ObjectId(branchId),
//             isActive: true,
//             $expr: { $lte: ['$availableQuantity', '$minThreshold'] }
//         })
//         .select('name sku unit availableQuantity minThreshold costPerUnit lastRestockedAt')
//         .sort({ availableQuantity: 1 })
//         .lean();

//         return lowStockItems.map(item => ({
//             ...item,
//             shortage: item.minThreshold - item.availableQuantity,
//             reorderCostEstimate: (item.minThreshold - item.availableQuantity) * item.costPerUnit
//         }));
//     }

//     /**
//      * Kitchen Performance Report (Preparation/Cook times)
//      */
//     static async getKitchenReport(branchId: string, filters: ReportFilters) {
//         const matchQuery = this.buildBaseMatchQuery(branchId, filters, true);
//         // Include chef assignment details
//         matchQuery['chefAssignment.readyAt'] = { $exists: true };
//         matchQuery['chefAssignment.startedPreparingAt'] = { $exists: true };

//         const stats = await OrderModel.aggregate([
//             { $match: matchQuery },
//             {
//                 $project: {
//                     prepTimeMinutes: {
//                         $divide: [
//                             { $subtract: ['$chefAssignment.readyAt', '$chefAssignment.startedPreparingAt'] },
//                             60000
//                         ]
//                     }
//                 }
//             },
//             {
//                 $group: {
//                     _id: null,
//                     averagePrepTime: { $avg: '$prepTimeMinutes' },
//                     maxPrepTime: { $max: '$prepTimeMinutes' },
//                     minPrepTime: { $min: '$prepTimeMinutes' },
//                     totalKitchenOrders: { $sum: 1 }
//                 }
//             }
//         ]);

//         return stats[0] || {
//             averagePrepTime: 0,
//             maxPrepTime: 0,
//             minPrepTime: 0,
//             totalKitchenOrders: 0
//         };
//     }

//     /**
//      * Priority 1: Void & Refund Analysis Report
//      */
//     static async getVoidRefundAnalysis(branchId: string, filters: ReportFilters) {
//         const matchQuery: any = { branchId: new Types.ObjectId(branchId) };
//         if (filters.fromDate || filters.toDate) {
//             matchQuery.timestamp = {};
//             if (filters.fromDate) matchQuery.timestamp.$gte = filters.fromDate;
//             if (filters.toDate) matchQuery.timestamp.$lte = filters.toDate;
//         }

//         const employeeAgg = await VoidRefundLogModel.aggregate([
//             { $match: matchQuery },
//             {
//                 $group: {
//                     _id: { employeeId: '$employeeId', type: '$type' },
//                     count: { $sum: 1 },
//                     totalAmount: { $sum: '$amount' }
//                 }
//             },
//             {
//                 $group: {
//                     _id: '$_id.employeeId',
//                     voidCount: { 
//                         $sum: { $cond: [{ $eq: ['$_id.type', 'VOID'] }, '$count', 0] } 
//                     },
//                     voidAmount: { 
//                         $sum: { $cond: [{ $eq: ['$_id.type', 'VOID'] }, '$totalAmount', 0] } 
//                     },
//                     refundCount: { 
//                         $sum: { $cond: [{ $eq: ['$_id.type', 'REFUND'] }, '$count', 0] } 
//                     },
//                     refundAmount: { 
//                         $sum: { $cond: [{ $eq: ['$_id.type', 'REFUND'] }, '$totalAmount', 0] } 
//                     }
//                 }
//             }
//         ]);

//         const populatedEmployeeStats = await VoidRefundLogModel.populate(employeeAgg, {
//             path: '_id',
//             select: 'name email role'
//         });

//         const timeline = await VoidRefundLogModel.aggregate([
//             { $match: matchQuery },
//             {
//                 $group: {
//                     _id: { 
//                         date: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
//                         type: '$type' 
//                     },
//                     amount: { $sum: '$amount' }
//                 }
//             },
//             { $sort: { '_id.date': 1 } }
//         ]);

//         return {
//             employeeStats: (populatedEmployeeStats as any[]).map(stat => ({
//                 employee: stat._id,
//                 voidCount: stat.voidCount,
//                 voidAmount: stat.voidAmount,
//                 refundCount: stat.refundCount,
//                 refundAmount: stat.refundAmount,
//                 // Flag if void count > 5 (basic threshold for alert)
//                 isFlagged: stat.voidCount > 5 || stat.refundCount > 5
//             })),
//             timeline: timeline.map(t => ({
//                 date: t._id.date,
//                 type: t._id.type,
//                 amount: t.amount
//             }))
//         };
//     }

//     /**
//      * Priority 1: Cash Drawer Discrepancy Report
//      */
//     static async getCashDrawerReport(branchId: string, filters: ReportFilters) {
//         const matchQuery: any = { branchId: new Types.ObjectId(branchId) };
//         if (filters.fromDate || filters.toDate) {
//             matchQuery.shiftStart = {};
//             if (filters.fromDate) matchQuery.shiftStart.$gte = filters.fromDate;
//             if (filters.toDate) matchQuery.shiftStart.$lte = filters.toDate;
//         }

//         const shifts = await CashDrawerShiftModel.find(matchQuery)
//             .populate('cashierId', 'name email role')
//             .sort({ shiftStart: -1 })
//             .lean();

//         return shifts;
//     }

//     /**
//      * Fraud Detection and Security Audit Report
//      */
//     static async getFraudReport(branchId: string, filters: ReportFilters) {
//         const matchBranch = { branch: new Types.ObjectId(branchId) };
//         const timeFilter: any = {};
//         if (filters.fromDate || filters.toDate) {
//             timeFilter.timestamp = {};
//             if (filters.fromDate) timeFilter.timestamp.$gte = filters.fromDate;
//             if (filters.toDate) timeFilter.timestamp.$lte = filters.toDate;
//         }

//         // 1. Audit Log logs related to Order or Payment modifications
//         const auditLogs = await AuditLogModel.find({
//             ...matchBranch,
//             ...timeFilter,
//             resourceType: { $in: ['ORDER', 'PAYMENT'] }
//         })
//         .populate('performedBy', 'name email role')
//         .sort({ timestamp: -1 })
//         .limit(100)
//         .lean();

//         // 2. High Discount Orders (Possible price manipulation fraud)
//         const discountMatch = this.buildBaseMatchQuery(branchId, filters, false);
//         discountMatch.discountAmount = { $gt: 0 };
//         // Flag orders where discount is higher than 40% of subTotal
//         const suspiciousDiscounts = await OrderModel.aggregate([
//             { $match: discountMatch },
//             {
//                 $project: {
//                     orderCode: 1,
//                     customerName: 1,
//                     subTotal: 1,
//                     discountAmount: 1,
//                     totalAmount: 1,
//                     paymentStatus: 1,
//                     orderStatus: 1,
//                     createdBy: 1,
//                     discountRatio: {
//                         $cond: [
//                             { $gt: ['$subTotal', 0] },
//                             { $divide: ['$discountAmount', '$subTotal'] },
//                             0
//                         ]
//                     }
//                 }
//             },
//             { $match: { discountRatio: { $gt: 0.40 } } },
//             { $sort: { discountRatio: -1 } }
//         ]);

//         // Populate createdBy details if needed
//         const populatedDiscounts = await OrderModel.populate(suspiciousDiscounts, {
//             path: 'createdBy',
//             select: 'name email role'
//         });

//         // 3. High cancellation rates per waiter/user
//         const cancellationMatch = this.buildBaseMatchQuery(branchId, filters, false);
//         cancellationMatch.orderStatus = 'CANCELLED';
//         const cancellationsByUser = await OrderModel.aggregate([
//             { $match: cancellationMatch },
//             {
//                 $group: {
//                     _id: '$createdBy',
//                     cancelledCount: { $sum: 1 },
//                     lostRevenue: { $sum: '$totalAmount' }
//                 }
//             },
//             { $sort: { cancelledCount: -1 } }
//         ]);

//         const populatedCancellations = await OrderModel.populate(cancellationsByUser, {
//             path: '_id',
//             select: 'name email role'
//         });

//         return {
//             auditLogs,
//             suspiciousDiscounts: populatedDiscounts,
//             cancellationsByUser: populatedCancellations.map((c: any) => ({
//                 user: c._id,
//                 cancelledCount: c.cancelledCount,
//                 lostRevenue: Math.round(c.lostRevenue * 100) / 100
//             }))
//         };
//     }

//     /**
//      * Enhanced Employee Performance Report
//      * Comprehensive performance metrics with weighted scoring for each employee.
//      */
//     static async getEmployeePerformanceReport(branchId: string, filters: ReportFilters) {
//         const matchQuery = this.buildBaseMatchQuery(branchId, filters, false);

//         // Main aggregation: group all orders (including cancelled) by employee
//         const employeeAgg = await OrderModel.aggregate([
//             { $match: matchQuery },
//             { $unwind: { path: '$items', preserveNullAndEmptyArrays: true } },
//             {
//                 $group: {
//                     _id: { employeeId: '$createdBy', orderId: '$_id' },
//                     orderStatus: { $first: '$orderStatus' },
//                     totalAmount: { $first: '$totalAmount' },
//                     discountAmount: { $first: '$discountAmount' },
//                     subTotal: { $first: '$subTotal' },
//                     itemCount: { $sum: { $ifNull: ['$items.quantity', 0] } },
//                     preparedAt: { $first: '$preparedAt' },
//                     acceptedAt: { $first: '$acceptedAt' },
//                     createdAt: { $first: '$createdAt' }
//                 }
//             },
//             {
//                 $group: {
//                     _id: '$_id.employeeId',
//                     totalOrders: { $sum: 1 },
//                     totalRevenue: {
//                         $sum: {
//                             $cond: [{ $eq: ['$orderStatus', 'COMPLETED'] }, '$totalAmount', 0]
//                         }
//                     },
//                     totalItemsSold: { $sum: '$itemCount' },
//                     totalDiscounts: { $sum: { $ifNull: ['$discountAmount', 0] } },
//                     totalSubTotal: {
//                         $sum: {
//                             $cond: [{ $eq: ['$orderStatus', 'COMPLETED'] }, '$subTotal', 0]
//                         }
//                     },
//                     voidCancelledCount: {
//                         $sum: {
//                             $cond: [{ $eq: ['$orderStatus', 'CANCELLED'] }, 1, 0]
//                         }
//                     },
//                     completedCount: {
//                         $sum: {
//                             $cond: [{ $eq: ['$orderStatus', 'COMPLETED'] }, 1, 0]
//                         }
//                     },
//                     avgPrepTime: {
//                         $avg: {
//                             $cond: [
//                                 { $and: [
//                                     { $ifNull: ['$preparedAt', false] },
//                                     { $ifNull: ['$acceptedAt', false] }
//                                 ]},
//                                 { $divide: [
//                                     { $subtract: ['$preparedAt', '$acceptedAt'] },
//                                     60000
//                                 ]},
//                                 null
//                             ]
//                         }
//                     },
//                     orderHours: {
//                         $push: { $hour: '$createdAt' }
//                     }
//                 }
//             }
//         ]);

//         if (employeeAgg.length === 0) {
//             return [];
//         }

//         // Calculate global max values for normalization
//         const maxRevenue = Math.max(...employeeAgg.map((e: any) => e.totalRevenue), 1);
//         const maxOrders = Math.max(...employeeAgg.map((e: any) => e.completedCount), 1);
//         // For prep time, lower is better — find the minimum (best) and maximum (worst)
//         const prepTimes = employeeAgg
//             .map((e: any) => e.avgPrepTime)
//             .filter((t: any) => t !== null && t > 0);
//         const minPrepTime = prepTimes.length > 0 ? Math.min(...prepTimes) : 0;
//         const maxPrepTime = prepTimes.length > 0 ? Math.max(...prepTimes) : 1;

//         const results = employeeAgg.map((emp: any) => {
//             const avgOrderValue = emp.completedCount > 0
//                 ? Math.round((emp.totalRevenue / emp.completedCount) * 100) / 100
//                 : 0;

//             const voidRate = emp.totalOrders > 0
//                 ? emp.voidCancelledCount / emp.totalOrders
//                 : 0;

//             const discountRatio = emp.totalSubTotal > 0
//                 ? emp.totalDiscounts / emp.totalSubTotal
//                 : 0;

//             // Find peak hour (most frequent hour)
//             const hourCounts: Record<number, number> = {};
//             (emp.orderHours || []).forEach((h: number) => {
//                 hourCounts[h] = (hourCounts[h] || 0) + 1;
//             });
//             let peakHour = 0;
//             let peakHourOrders = 0;
//             for (const [hour, count] of Object.entries(hourCounts)) {
//                 if ((count as number) > peakHourOrders) {
//                     peakHour = parseInt(hour);
//                     peakHourOrders = count as number;
//                 }
//             }

//             // Performance Score Calculation (0-100)
//             // Revenue contribution: 30%
//             const revenueScore = (emp.totalRevenue / maxRevenue) * 30;
//             // Order volume: 25%
//             const volumeScore = (emp.completedCount / maxOrders) * 25;
//             // Prep speed: 20% (lower is better; if no data, give neutral 10)
//             let prepSpeedScore = 10;
//             if (emp.avgPrepTime !== null && emp.avgPrepTime > 0 && maxPrepTime > minPrepTime) {
//                 prepSpeedScore = ((maxPrepTime - emp.avgPrepTime) / (maxPrepTime - minPrepTime)) * 20;
//             } else if (emp.avgPrepTime !== null && prepTimes.length === 1) {
//                 prepSpeedScore = 20; // Only employee with prep data gets full marks
//             }
//             // Low void/cancellation rate: 15% (lower void rate = higher score)
//             const voidScore = (1 - voidRate) * 15;
//             // Low discount ratio: 10% (lower discount ratio = higher score)
//             const discountScore = (1 - Math.min(discountRatio, 1)) * 10;

//             const performanceScore = Math.round(
//                 (revenueScore + volumeScore + prepSpeedScore + voidScore + discountScore) * 100
//             ) / 100;

//             return {
//                 _id: emp._id,
//                 totalOrders: emp.totalOrders,
//                 completedOrders: emp.completedCount,
//                 totalRevenue: Math.round(emp.totalRevenue * 100) / 100,
//                 avgOrderValue,
//                 totalItemsSold: emp.totalItemsSold,
//                 totalDiscounts: Math.round(emp.totalDiscounts * 100) / 100,
//                 discountRatio: Math.round(discountRatio * 10000) / 100,
//                 voidCancelledCount: emp.voidCancelledCount,
//                 voidRate: Math.round(voidRate * 10000) / 100,
//                 avgPrepTimeMinutes: emp.avgPrepTime !== null
//                     ? Math.round(emp.avgPrepTime * 100) / 100
//                     : null,
//                 peakHour: {
//                     hour: peakHour,
//                     label: `${peakHour.toString().padStart(2, '0')}:00 - ${(peakHour + 1).toString().padStart(2, '0')}:00`,
//                     orders: peakHourOrders
//                 },
//                 performanceScore
//             };
//         });

//         // Sort by performance score descending
//         results.sort((a: any, b: any) => b.performanceScore - a.performanceScore);

//         // Populate employee details
//         const populatedResults = await OrderModel.populate(results, {
//             path: '_id',
//             select: 'name email role'
//         });

//         return populatedResults.map((stat: any) => ({
//             employee: stat._id,
//             totalOrders: stat.totalOrders,
//             completedOrders: stat.completedOrders,
//             totalRevenue: stat.totalRevenue,
//             avgOrderValue: stat.avgOrderValue,
//             totalItemsSold: stat.totalItemsSold,
//             totalDiscounts: stat.totalDiscounts,
//             discountRatio: stat.discountRatio,
//             voidCancelledCount: stat.voidCancelledCount,
//             voidRate: stat.voidRate,
//             avgPrepTimeMinutes: stat.avgPrepTimeMinutes,
//             peakHour: stat.peakHour,
//             performanceScore: stat.performanceScore
//         }));
//     }

//     /**
//      * Priority 4: Multi-Branch Comparison Report
//      * For Regional Managers and Admins to compare KPIs across locations.
//      */
//     static async getMultiBranchComparison(filters: ReportFilters) {
//         const matchQuery: any = {};
        
//         // Only include completed orders for accurate sales reporting
//         matchQuery.orderStatus = 'COMPLETED';

//         if (filters.fromDate || filters.toDate) {
//             matchQuery.createdAt = {};
//             if (filters.fromDate) matchQuery.createdAt.$gte = filters.fromDate;
//             if (filters.toDate) matchQuery.createdAt.$lte = filters.toDate;
//         }

//         const branchAgg = await OrderModel.aggregate([
//             { $match: matchQuery },
//             {
//                 $group: {
//                     _id: '$branchId',
//                     totalOrders: { $sum: 1 },
//                     netSales: { $sum: '$totalAmount' },
//                     totalDiscounts: { $sum: '$discountAmount' },
//                     averageTicket: { $avg: '$totalAmount' }
//                 }
//             },
//             { $sort: { netSales: -1 } }
//         ]);

//         const populatedBranchStats = await OrderModel.populate(branchAgg, {
//             path: '_id',
//             model: 'Branch',
//             select: 'name city code'
//         });

//         return populatedBranchStats.map((stat: any) => ({
//             branch: stat._id,
//             totalOrders: stat.totalOrders,
//             netSales: Math.round(stat.netSales * 100) / 100,
//             totalDiscounts: Math.round(stat.totalDiscounts * 100) / 100,
//             averageTicket: Math.round(stat.averageTicket * 100) / 100
//         }));
//     }
// }

// note: test code 

// import { Types } from 'mongoose';
// import OrderModel from '../order/order.model';
// import AuditLogModel from '../../models/AuditLog';
// import VoidRefundLogModel from '../../models/VoidRefundLog';
// import CashDrawerShiftModel from '../../models/CashDrawerShift';
// import WasteLogModel from '../../models/WasteLog';
// import InventoryItemModel from '../inventory/inventory.model';

// export interface ReportFilters {
//     fromDate?: Date;
//     toDate?: Date;
//     orderType?: 'dinein' | 'takeaway' | 'online';
//     paymentMethod?: 'COD' | 'STRIPE' | 'BANK';
//     branchId?: string;
// }

// export class ReportsService {
    
//     private static buildBaseMatchQuery(branchId: string, filters: ReportFilters, requirePaid: boolean = true) {
//         const query: any = {
//             branchId: new Types.ObjectId(branchId)
//         };

//         if (requirePaid) {
//             query.orderStatus = 'COMPLETED';
//             query.paymentStatus = 'paid';
//         }

//         if (filters.orderType) {
//             query.orderType = filters.orderType;
//         }

//         if (filters.paymentMethod) {
//             query.paymentMethod = filters.paymentMethod;
//         }

//         if (filters.fromDate || filters.toDate) {
//             query.createdAt = {};
//             if (filters.fromDate) {
//                 query.createdAt.$gte = filters.fromDate;
//             }
//             if (filters.toDate) {
//                 query.createdAt.$lte = filters.toDate;
//             }
//         }

//         return query;
//     }

//     static async getSalesReport(branchId: string, filters: ReportFilters) {
//         const matchQuery = this.buildBaseMatchQuery(branchId, filters, true);

//         const salesStats = await OrderModel.aggregate([
//             { $match: matchQuery },
//             {
//                 $group: {
//                     _id: null,
//                     totalSales: { $sum: '$totalAmount' },
//                     subTotal: { $sum: '$subTotal' },
//                     tax: { $sum: '$tax' },
//                     deliveryFee: { $sum: '$deliveryFee' },
//                     discountAmount: { $sum: '$discountAmount' },
//                     totalCost: { $sum: '$totalCost' },
//                     profit: { $sum: '$profit' },
//                     orderCount: { $sum: 1 }
//                 }
//             }
//         ]);

//         const salesTrend = await OrderModel.aggregate([
//             { $match: matchQuery },
//             {
//                 $group: {
//                     _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
//                     revenue: { $sum: '$totalAmount' },
//                     orders: { $sum: 1 }
//                 }
//             },
//             { $sort: { _id: 1 } },
//             {
//                 $project: {
//                     _id: 0,
//                     date: '$_id',
//                     revenue: 1,
//                     orders: 1
//                 }
//             }
//         ]);

//         const summary = salesStats[0] || {
//             totalSales: 0,
//             subTotal: 0,
//             tax: 0,
//             deliveryFee: 0,
//             discountAmount: 0,
//             totalCost: 0,
//             profit: 0,
//             orderCount: 0
//         };

//         return { summary, trend: salesTrend };
//     }

//     static async getProductReport(branchId: string, filters: ReportFilters) {
//         const matchQuery = this.buildBaseMatchQuery(branchId, filters, true);

//         const productAgg = await OrderModel.aggregate([
//             { $match: matchQuery },
//             {
//                 $facet: {
//                     sales: [
//                         { $unwind: '$items' },
//                         {
//                             $group: {
//                                 _id: '$items.menuItem',
//                                 productName: { $first: '$items.name' },
//                                 quantitySold: { $sum: '$items.quantity' },
//                                 revenueGenerated: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
//                             }
//                         }
//                     ],
//                     costs: [
//                         { $unwind: '$costBreakdown' },
//                         {
//                             $group: {
//                                 _id: '$costBreakdown.menuItemId',
//                                 costConsumed: { $sum: { $multiply: ['$costBreakdown.quantityUsed', '$costBreakdown.costPrice'] } }
//                             }
//                         }
//                     ]
//                 }
//             }
//         ]);

//         const sales = productAgg[0]?.sales || [];
//         const costs = productAgg[0]?.costs || [];
//         const costMap = new Map(costs.map((c: any) => [c._id?.toString(), c.costConsumed || 0]));

  
//     }

//     static async getEmployeeFinancialReport(branchId: string, filters: ReportFilters) {
//         const matchQuery = this.buildBaseMatchQuery(branchId, filters, true);

//         // Native MongoDB Pipeline optimization: Joins data natively instead of running separate queries
//         const employeeAgg = await OrderModel.aggregate([
//             { $match: matchQuery },
//             {
//                 $group: {
//                     _id: '$createdBy',
//                     openedChecks: { $sum: 1 },
//                     itemsSold: { $sum: { $size: { $ifNull: ['$items', []] } } },
//                     totalSales: { $sum: '$totalAmount' },
//                     discountsGiven: { $sum: '$discountAmount' },
//                     cashTenders: {
//                         $sum: { $cond: [{ $eq: ['$paymentMethod', 'COD'] }, '$totalAmount', 0] }
//                     },
//                     cardTenders: {
//                         $sum: { $cond: [{ $in: ['$paymentMethod', ['STRIPE', 'BANK']] }, '$totalAmount', 0] }
//                     }
//                 }
//             },
//             {
//                 $lookup: {
//                     from: 'users', // Assumes collection name matching User Schema
//                     localField: '_id',
//                     foreignField: '_id',
//                     as: 'employeeDetails'
//                 }
//             },
//             { $unwind: { path: '$employeeDetails', preserveNullAndEmptyArrays: true } },
//             { $sort: { totalSales: -1 } }
//         ]);

//         return employeeAgg.map((stat: any) => ({
//             employee: stat.employeeDetails ? {
//                 _id: stat._id,
//                 name: stat.employeeDetails.name,
//                 email: stat.employeeDetails.email,
//                 role: stat.employeeDetails.role
//             } : null,
//             openedChecks: stat.openedChecks,
//             itemsSold: stat.itemsSold,
//             totalSales: Math.round(stat.totalSales * 100) / 100,
//             discountsGiven: Math.round(stat.discountsGiven * 100) / 100,
//             tenders: {
//                 cash: Math.round(stat.cashTenders * 100) / 100,
//                 card: Math.round(stat.cardTenders * 100) / 100
//             }
//         }));
//     }

//     static async getVoidRefundAnalysis(branchId: string, filters: ReportFilters) {
//         const matchQuery: any = { branchId: new Types.ObjectId(branchId) };
//         if (filters.fromDate || filters.toDate) {
//             matchQuery.timestamp = {};
//             if (filters.fromDate) matchQuery.timestamp.$gte = filters.fromDate;
//             if (filters.toDate) matchQuery.timestamp.$lte = filters.toDate;
//         }

//         const employeeAgg = await VoidRefundLogModel.aggregate([
//             { $match: matchQuery },
//             {
//                 $group: {
//                     _id: { employeeId: '$employeeId', type: '$type' },
//                     count: { $sum: 1 },
//                     totalAmount: { $sum: '$amount' }
//                 }
//             },
//             {
//                 $group: {
//                     _id: '$_id.employeeId',
//                     voidCount: { $sum: { $cond: [{ $eq: ['$_id.type', 'VOID'] }, '$count', 0] } },
//                     voidAmount: { $sum: { $cond: [{ $eq: ['$_id.type', 'VOID'] }, '$totalAmount', 0] } },
//                     refundCount: { $sum: { $cond: [{ $eq: ['$_id.type', 'REFUND'] }, '$count', 0] } },
//                     refundAmount: { $sum: { $cond: [{ $eq: ['$_id.type', 'REFUND'] }, '$totalAmount', 0] } }
//                 }
//             },
//             {
//                 $lookup: {
//                     from: 'users',
//                     localField: '_id',
//                     foreignField: '_id',
//                     as: 'employeeDetails'
//                 }
//             },
//             { $unwind: { path: '$employeeDetails', preserveNullAndEmptyArrays: true } }
//         ]);

//         const timeline = await VoidRefundLogModel.aggregate([
//             { $match: matchQuery },
//             {
//                 $group: {
//                     _id: { 
//                         date: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
//                         type: '$type' 
//                     },
//                     amount: { $sum: '$amount' }
//                 }
//             },
//             { $sort: { '_id.date': 1 } }
//         ]);

//         return {
//             employeeStats: employeeAgg.map(stat => ({
//                 employee: stat.employeeDetails ? {
//                     _id: stat._id,
//                     name: stat.employeeDetails.name,
//                     email: stat.employeeDetails.email,
//                     role: stat.employeeDetails.role
//                 } : null,
//                 voidCount: stat.voidCount,
//                 voidAmount: stat.voidAmount,
//                 refundCount: stat.refundCount,
//                 refundAmount: stat.refundAmount,
//                 isFlagged: stat.voidCount > 5 || stat.refundCount > 5
//             })),
//             timeline: timeline.map(t => ({
//                 date: t._id.date,
//                 type: t._id.type,
//                 amount: t.amount
//             }))
//         };
//     }

//     static async getPaymentReport(branchId: string, filters: ReportFilters) {
//         return OrderModel.aggregate([
//             { $match: this.buildBaseMatchQuery(branchId, filters, true) },
//             {
//                 $group: {
//                     _id: '$paymentMethod',
//                     totalAmount: { $sum: '$totalAmount' },
//                     orderCount: { $sum: 1 }
//                 }
//             },
//             {
//                 $project: {
//                     _id: 0,
//                     paymentMethod: '$_id',
//                     totalAmount: 1,
//                     orderCount: 1
//                 }
//             }
//         ]);
//     }

//     static async getKitchenReport(branchId: string, filters: ReportFilters) {
//         const matchQuery = this.buildBaseMatchQuery(branchId, filters, true);
//         matchQuery['chefAssignment.readyAt'] = { $exists: true };
//         matchQuery['chefAssignment.startedPreparingAt'] = { $exists: true };

//         const stats = await OrderModel.aggregate([
//             { $match: matchQuery },
//             {
//                 $project: {
//                     prepTimeMinutes: {
//                         $divide: [
//                             { $subtract: ['$chefAssignment.readyAt', '$chefAssignment.startedPreparingAt'] },
//                             60000
//                         ]
//                     }
//                 }
//             },
//             {
//                 $group: {
//                     _id: null,
//                     averagePrepTime: { $avg: '$prepTimeMinutes' },
//                     maxPrepTime: { $max: '$prepTimeMinutes' },
//                     minPrepTime: { $min: '$prepTimeMinutes' },
//                     totalKitchenOrders: { $sum: 1 }
//                 }
//             }
//         ]);

//         return stats[0] || { averagePrepTime: 0, maxPrepTime: 0, minPrepTime: 0, totalKitchenOrders: 0 };
//     }

//     static async getFraudReport(branchId: string, filters: ReportFilters) {
//         const matchBranch = { branch: new Types.ObjectId(branchId) };
//         const timeFilter: any = {};
//         if (filters.fromDate || filters.toDate) {
//             timeFilter.timestamp = {};
//             if (filters.fromDate) timeFilter.timestamp.$gte = filters.fromDate;
//             if (filters.toDate) timeFilter.timestamp.$lte = filters.toDate;
//         }

//         const auditLogs = await AuditLogModel.find({
//             ...matchBranch,
//             ...timeFilter,
//             resourceType: { $in: ['ORDER', 'PAYMENT'] }
//         })
//         .populate('performedBy', 'name email role')
//         .sort({ timestamp: -1 })
//         .limit(100)
//         .lean();

//         const discountMatch = this.buildBaseMatchQuery(branchId, filters, false);
//         discountMatch.discountAmount = { $gt: 0 };

//         const suspiciousDiscounts = await OrderModel.aggregate([
//             { $match: discountMatch },
//             {
//                 $project: {
//                     orderCode: 1,
//                     customerName: 1,
//                     subTotal: 1,
//                     discountAmount: 1,
//                     totalAmount: 1,
//                     paymentStatus: 1,
//                     orderStatus: 1,
//                     createdBy: 1,
//                     discountRatio: {
//                         $cond: [{ $gt: ['$subTotal', 0] }, { $divide: ['$discountAmount', '$subTotal'] }, 0]
//                     }
//                 }
//             },
//             { $match: { discountRatio: { $gt: 0.40 } } },
//             {
//                 $lookup: {
//                     from: 'users',
//                     localField: 'createdBy',
//                     foreignField: '_id',
//                     as: 'creatorDetails'
//                 }
//             },
//             { $unwind: { path: '$creatorDetails', preserveNullAndEmptyArrays: true } },
//             { $sort: { discountRatio: -1 } }
//         ]);

//         const cancellationMatch = this.buildBaseMatchQuery(branchId, filters, false);
//         cancellationMatch.orderStatus = 'CANCELLED';
        
//         const cancellationsByUser = await OrderModel.aggregate([
//             { $match: cancellationMatch },
//             {
//                 $group: {
//                     _id: '$createdBy',
//                     cancelledCount: { $sum: 1 },
//                     lostRevenue: { $sum: '$totalAmount' }
//                 }
//             },
//             {
//                 $lookup: {
//                     from: 'users',
//                     localField: '_id',
//                     foreignField: '_id',
//                     as: 'creatorDetails'
//                 }
//             },
//             { $unwind: { path: '$creatorDetails', preserveNullAndEmptyArrays: true } },
//             { $sort: { cancelledCount: -1 } }
//         ]);

//         return {
//             auditLogs,
//             suspiciousDiscounts: suspiciousDiscounts.map((d: any) => ({
//                 ...d,
//                 createdBy: d.creatorDetails ? {
//                     _id: d.createdBy,
//                     name: d.creatorDetails.name,
//                     email: d.creatorDetails.email,
//                     role: d.creatorDetails.role
//                 } : null,
//                 creatorDetails: undefined
//             })),
//             cancellationsByUser: cancellationsByUser.map((c: any) => ({
//                 user: c.creatorDetails ? {
//                     _id: c._id,
//                     name: c.creatorDetails.name,
//                     email: c.creatorDetails.email,
//                     role: c.creatorDetails.role
//                 } : null,
//                 cancelledCount: c.cancelledCount,
//                 lostRevenue: Math.round(c.lostRevenue * 100) / 100
//             }))
//         };
//     }
// }      return sales.map((p: any) => {
//             const cogs = costMap.get(p._id?.toString()) || 0;
//             const profit = p.revenueGenerated - cogs;
//             return {
//                 productId: p._id ? p._id.toString() : 'unknown',
//                 productName: p.productName,
//                 quantitySold: p.quantitySold,
//                 revenueGenerated: Math.round(p.revenueGenerated * 100) / 100,
//                 cogs: Math.round(cogs * 100) / 100,
//                 netProfit: Math.round(profit * 100) / 100
//             };
//         });


import BranchModel from '../../models/Branch';
import RestaurantModel from '../../models/Restaurant';
import UserModel from '../../models/User';
import AppError from '../../utils/AppError';
import { Types } from 'mongoose';
import OrderModel from '../order/order.model';
import AuditLogModel from '../../models/AuditLog';
import VoidRefundLogModel from '../../models/VoidRefundLog';
import CashDrawerShiftModel from '../../models/CashDrawerShift';
import WasteLogModel from '../../models/WasteLog';
import InventoryItemModel from '../inventory/inventory.model';

export interface ReportFilters {
    fromDate?: Date;
    toDate?: Date;
    orderType?: 'dinein' | 'takeaway' | 'online';
    paymentMethod?: 'COD' | 'STRIPE' | 'BANK';
    branchId?: string;
}

async function reportBranch(branchId: string) {
    const branch = await BranchModel.findOne({ _id: branchId, isActive: true }).select('restaurantId').lean();
    if (!branch) throw new AppError('Report branch unavailable.', 404);
    return { branchId: branch._id, restaurantId: branch.restaurantId };
}

async function reportEmployees(branchId: string) {
    const branch = await reportBranch(branchId);
    const restaurant = await RestaurantModel.findOne({ _id: branch.restaurantId, isActive: true }).select('owner').lean();
    if (!restaurant) throw new AppError('Report tenant unavailable.', 404);
    return { $or: [
        { branchId: branch.branchId, restaurantId: { $in: [branch.restaurantId, null] } },
        { _id: restaurant.owner, role: 'admin' },
        { restaurantId: branch.restaurantId, role: 'manager', managerScope: 'restaurant' },
    ] };
}

export class ReportsService {
    
    private static async buildBaseMatchQuery(branchId: string, filters: ReportFilters, requirePaid: boolean = true) {
        const query: any = { ...await reportBranch(branchId) };

        if (requirePaid) {
            query.orderStatus = 'COMPLETED';
            query.paymentStatus = 'paid';
        }

        if (filters.orderType) {
            query.orderType = filters.orderType;
        }

        if (filters.paymentMethod) {
            query.paymentMethod = filters.paymentMethod;
        }

        if (filters.fromDate || filters.toDate) {
            query.createdAt = {};
            if (filters.fromDate) {
                query.createdAt.$gte = filters.fromDate;
            }
            if (filters.toDate) {
                query.createdAt.$lte = filters.toDate;
            }
        }

        return query;
    }

    static async getSalesReport(branchId: string, filters: ReportFilters) {
        const matchQuery = await this.buildBaseMatchQuery(branchId, filters, true);

        const salesStats = await OrderModel.aggregate([
            { $match: matchQuery },
            {
                $group: {
                    _id: null,
                    totalSales: { $sum: '$totalAmount' },
                    subTotal: { $sum: '$subTotal' },
                    tax: { $sum: '$tax' },
                    deliveryFee: { $sum: '$deliveryFee' },
                    discountAmount: { $sum: '$discountAmount' },
                    totalCost: { $sum: '$totalCost' },
                    profit: { $sum: '$profit' },
                    orderCount: { $sum: 1 }
                }
            }
        ]);

        const salesTrend = await OrderModel.aggregate([
            { $match: matchQuery },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                    revenue: { $sum: '$totalAmount' },
                    orders: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } },
            {
                $project: {
                    _id: 0,
                    date: '$_id',
                    revenue: 1,
                    orders: 1
                }
            }
        ]);

        const summary = salesStats[0] || {
            totalSales: 0,
            subTotal: 0,
            tax: 0,
            deliveryFee: 0,
            discountAmount: 0,
            totalCost: 0,
            profit: 0,
            orderCount: 0
        };

        return { summary, trend: salesTrend };
    }

    static async getProductReport(branchId: string, filters: ReportFilters) {
        const matchQuery = await this.buildBaseMatchQuery(branchId, filters, true);

        const productAgg = await OrderModel.aggregate([
            { $match: matchQuery },
            {
                $facet: {
                    sales: [
                        { $unwind: '$items' },
                        {
                            $group: {
                                _id: '$items.menuItem',
                                productName: { $first: '$items.name' },
                                quantitySold: { $sum: '$items.quantity' },
                                revenueGenerated: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
                            }
                        }
                    ],
                    costs: [
                        { $unwind: '$costBreakdown' },
                        {
                            $group: {
                                _id: '$costBreakdown.menuItemId',
                                costConsumed: { $sum: { $multiply: ['$costBreakdown.quantityUsed', '$costBreakdown.costPrice'] } }
                            }
                        }
                    ]
                }
            }
        ]);

        const sales = productAgg[0]?.sales || [];
        const costs = productAgg[0]?.costs || [];
        const costMap = new Map(costs.map((c: any) => [c._id?.toString(), c.costConsumed || 0]));

        // FIX: Moved loose return maps safely inside the method return block
        // return sales.map((p: any) => {
        //     const cogs = costMap.get(p._id?.toString()) || 0;
        //     const profit = p.revenueGenerated - cogs;
        //     return {
        //         productId: p._id ? p._id.toString() : 'unknown',
        //         productName: p.productName,
        //         quantitySold: p.quantitySold,
        //         revenueGenerated: Math.round(p.revenueGenerated * 100) / 100,
        //         cogs: Math.round(cogs * 100) / 100,
        //         netProfit: Math.round(profit * 100) / 100
        //     };
        // });
        return sales.map((p: any) => {
    // Force conversion to number to prevent arithmetic type errors
    const revenue = Number(p.revenueGenerated) || 0;
    const cogs = Number(costMap.get(p._id?.toString())) || 0;
    const profit = revenue - cogs;

    return {
        productId: p._id ? p._id.toString() : 'unknown',
        productName: p.productName || 'Unknown Product',
        quantitySold: Number(p.quantitySold) || 0,
        revenueGenerated: Math.round(revenue * 100) / 100,
        cogs: Math.round(cogs * 100) / 100,
        netProfit: Math.round(profit * 100) / 100
    };
});
    }

    static async getEmployeeFinancialReport(branchId: string, filters: ReportFilters) {
        const employeeFilter = await reportEmployees(branchId);
        const matchQuery = await this.buildBaseMatchQuery(branchId, filters, true);

        const employeeAgg = await OrderModel.aggregate([
            { $match: matchQuery },
            {
                $group: {
                    _id: '$createdBy',
                    openedChecks: { $sum: 1 },
                    itemsSold: { $sum: { $size: { $ifNull: ['$items', []] } } },
                    totalSales: { $sum: '$totalAmount' },
                    discountsGiven: { $sum: '$discountAmount' },
                    cashTenders: {
                        $sum: { $cond: [{ $eq: ['$paymentMethod', 'COD'] }, '$totalAmount', 0] }
                    },
                    cardTenders: {
                        $sum: { $cond: [{ $in: ['$paymentMethod', ['STRIPE', 'BANK']] }, '$totalAmount', 0] }
                    }
                }
            },
            {
                $lookup: {
                    from: UserModel.collection.name,
                    pipeline: [{ $match: employeeFilter }, { $project: { name: 1, email: 1, role: 1 } }],
                    localField: '_id',
                    foreignField: '_id',
                    as: 'employeeDetails'
                }
            },
            { $unwind: { path: '$employeeDetails', preserveNullAndEmptyArrays: true } },
            { $sort: { totalSales: -1 } }
        ]);

        return employeeAgg.map((stat: any) => ({
            employee: stat.employeeDetails ? {
                _id: stat._id,
                name: stat.employeeDetails.name,
                email: stat.employeeDetails.email,
                role: stat.employeeDetails.role
            } : null,
            openedChecks: stat.openedChecks,
            itemsSold: stat.itemsSold,
            totalSales: Math.round(stat.totalSales * 100) / 100,
            discountsGiven: Math.round(stat.discountsGiven * 100) / 100,
            tenders: {
                cash: Math.round(stat.cashTenders * 100) / 100,
                card: Math.round(stat.cardTenders * 100) / 100
            }
        }));
    }

    static async getVoidRefundAnalysis(branchId: string, filters: ReportFilters) {
        const employeeFilter = await reportEmployees(branchId);
        const matchQuery: any = { branchId: new Types.ObjectId(branchId) };
        if (filters.fromDate || filters.toDate) {
            matchQuery.timestamp = {};
            if (filters.fromDate) matchQuery.timestamp.$gte = filters.fromDate;
            if (filters.toDate) matchQuery.timestamp.$lte = filters.toDate;
        }

        const employeeAgg = await VoidRefundLogModel.aggregate([
            { $match: matchQuery },
            {
                $group: {
                    _id: { employeeId: '$employeeId', type: '$type' },
                    count: { $sum: 1 },
                    totalAmount: { $sum: '$amount' }
                }
            },
            {
                $group: {
                    _id: '$_id.employeeId',
                    voidCount: { $sum: { $cond: [{ $eq: ['$_id.type', 'VOID'] }, '$count', 0] } },
                    voidAmount: { $sum: { $cond: [{ $eq: ['$_id.type', 'VOID'] }, '$totalAmount', 0] } },
                    refundCount: { $sum: { $cond: [{ $eq: ['$_id.type', 'REFUND'] }, '$count', 0] } },
                    refundAmount: { $sum: { $cond: [{ $eq: ['$_id.type', 'REFUND'] }, '$totalAmount', 0] } }
                }
            },
            {
                $lookup: {
                    from: UserModel.collection.name,
                    pipeline: [{ $match: employeeFilter }, { $project: { name: 1, email: 1, role: 1 } }],
                    localField: '_id',
                    foreignField: '_id',
                    as: 'employeeDetails'
                }
            },
            { $unwind: { path: '$employeeDetails', preserveNullAndEmptyArrays: true } }
        ]);

        const timeline = await VoidRefundLogModel.aggregate([
            { $match: matchQuery },
            {
                $group: {
                    _id: { 
                        date: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
                        type: '$type' 
                    },
                    amount: { $sum: '$amount' }
                }
            },
            { $sort: { '_id.date': 1 } }
        ]);

        return {
            employeeStats: employeeAgg.map(stat => ({
                employee: stat.employeeDetails ? {
                    _id: stat._id,
                    name: stat.employeeDetails.name,
                    email: stat.employeeDetails.email,
                    role: stat.employeeDetails.role
                } : null,
                voidCount: stat.voidCount,
                voidAmount: stat.voidAmount,
                refundCount: stat.refundCount,
                refundAmount: stat.refundAmount,
                isFlagged: stat.voidCount > 5 || stat.refundCount > 5
            })),
            timeline: timeline.map(t => ({
                date: t._id.date,
                type: t._id.type,
                amount: t.amount
            }))
        };
    }

    static async getPaymentReport(branchId: string, filters: ReportFilters) {
        return OrderModel.aggregate([
            { $match: this.buildBaseMatchQuery(branchId, filters, true) },
            {
                $group: {
                    _id: '$paymentMethod',
                    totalAmount: { $sum: '$totalAmount' },
                    orderCount: { $sum: 1 }
                }
            },
            {
                $project: {
                    _id: 0,
                    paymentMethod: '$_id',
                    totalAmount: 1,
                    orderCount: 1
                }
            }
        ]);
    }

    static async getKitchenReport(branchId: string, filters: ReportFilters) {
        const matchQuery = await this.buildBaseMatchQuery(branchId, filters, true);
        matchQuery['chefAssignment.readyAt'] = { $exists: true };
        matchQuery['chefAssignment.startedPreparingAt'] = { $exists: true };

        const stats = await OrderModel.aggregate([
            { $match: matchQuery },
            {
                $project: {
                    prepTimeMinutes: {
                        $divide: [
                            { $subtract: ['$chefAssignment.readyAt', '$chefAssignment.startedPreparingAt'] },
                            60000
                        ]
                    }
                }
            },
            {
                $group: {
                    _id: null,
                    averagePrepTime: { $avg: '$prepTimeMinutes' },
                    maxPrepTime: { $max: '$prepTimeMinutes' },
                    minPrepTime: { $min: '$prepTimeMinutes' },
                    totalKitchenOrders: { $sum: 1 }
                }
            }
        ]);

        return stats[0] || { averagePrepTime: 0, maxPrepTime: 0, minPrepTime: 0, totalKitchenOrders: 0 };
    }

    static async getFraudReport(branchId: string, filters: ReportFilters) {
        const employeeFilter = await reportEmployees(branchId);
        const matchBranch = { branch: new Types.ObjectId(branchId) };
        const timeFilter: any = {};
        if (filters.fromDate || filters.toDate) {
            timeFilter.timestamp = {};
            if (filters.fromDate) timeFilter.timestamp.$gte = filters.fromDate;
            if (filters.toDate) timeFilter.timestamp.$lte = filters.toDate;
        }

        const auditLogs = await AuditLogModel.find({
            ...matchBranch,
            ...timeFilter,
            resourceType: { $in: ['ORDER', 'PAYMENT'] }
        })
        .populate({ path: 'performedBy', select: 'name email role', match: employeeFilter })
        .sort({ timestamp: -1 })
        .limit(100)
        .lean();

        const discountMatch = await this.buildBaseMatchQuery(branchId, filters, false);
        discountMatch.discountAmount = { $gt: 0 };

        const suspiciousDiscounts = await OrderModel.aggregate([
            { $match: discountMatch },
            {
                $project: {
                    orderCode: 1,
                    customerName: 1,
                    subTotal: 1,
                    discountAmount: 1,
                    totalAmount: 1,
                    paymentStatus: 1,
                    orderStatus: 1,
                    createdBy: 1,
                    discountRatio: {
                        $cond: [{ $gt: ['$subTotal', 0] }, { $divide: ['$discountAmount', '$subTotal'] }, 0]
                    }
                }
            },
            { $match: { discountRatio: { $gt: 0.40 } } },
            {
                $lookup: {
                    from: UserModel.collection.name,
                    pipeline: [{ $match: employeeFilter }, { $project: { name: 1, email: 1, role: 1 } }],
                    localField: 'createdBy',
                    foreignField: '_id',
                    as: 'creatorDetails'
                }
            },
            { $unwind: { path: '$creatorDetails', preserveNullAndEmptyArrays: true } },
            { $sort: { discountRatio: -1 } }
        ]);

        const cancellationMatch = await this.buildBaseMatchQuery(branchId, filters, false);
        cancellationMatch.orderStatus = 'CANCELLED';
        
        const cancellationsByUser = await OrderModel.aggregate([
            { $match: cancellationMatch },
            {
                $group: {
                    _id: '$createdBy',
                    cancelledCount: { $sum: 1 },
                    lostRevenue: { $sum: '$totalAmount' }
                }
            },
            {
                $lookup: {
                    from: UserModel.collection.name,
                    pipeline: [{ $match: employeeFilter }, { $project: { name: 1, email: 1, role: 1 } }],
                    localField: '_id',
                    foreignField: '_id',
                    as: 'creatorDetails'
                }
            },
            { $unwind: { path: '$creatorDetails', preserveNullAndEmptyArrays: true } },
            { $sort: { cancelledCount: -1 } }
        ]);

        return {
            auditLogs,
            suspiciousDiscounts: suspiciousDiscounts.map((d: any) => ({
                ...d,
                createdBy: d.creatorDetails ? {
                    _id: d.createdBy,
                    name: d.creatorDetails.name,
                    email: d.creatorDetails.email,
                    role: d.creatorDetails.role
                } : null,
                creatorDetails: undefined
            })),
            cancellationsByUser: cancellationsByUser.map((c: any) => ({
                user: c.creatorDetails ? {
                    _id: c._id,
                    name: c.creatorDetails.name,
                    email: c.creatorDetails.email,
                    role: c.creatorDetails.role
                } : null,
                cancelledCount: c.cancelledCount,
                lostRevenue: Math.round(c.lostRevenue * 100) / 100
            }))
        };
    }

    // -------------------------------------------------------------------------
    // UPDATED: Production Aggregations For Missing Controller Targets
    // -------------------------------------------------------------------------

    static async getCashDrawerReport(branchId: string, filters: ReportFilters) {
        const employeeFilter = await reportEmployees(branchId);
        const query: any = { branchId: new Types.ObjectId(branchId) };
        if (filters.fromDate || filters.toDate) {
            query.startTime = {};
            if (filters.fromDate) query.startTime.$gte = filters.fromDate;
            if (filters.toDate) query.startTime.$lte = filters.toDate;
        }

        return CashDrawerShiftModel.find(query)
            .populate({ path: 'employeeId', select: 'name email role', match: employeeFilter })
            .sort({ startTime: -1 })
            .lean();
    }

    static async getOrderTypeAnalysis(branchId: string, filters: ReportFilters) {
        const matchQuery = await this.buildBaseMatchQuery(branchId, filters, true);
        return OrderModel.aggregate([
            { $match: matchQuery },
            {
                $group: {
                    _id: '$orderType',
                    revenue: { $sum: '$totalAmount' },
                    count: { $sum: 1 }
                }
            },
            {
                $project: {
                    _id: 0,
                    orderType: '$_id',
                    revenue: { $round: ['$revenue', 2] },
                    count: 1
                }
            }
        ]);
    }

    static async getWasteReport(branchId: string, filters: ReportFilters) {
        const branch = await reportBranch(branchId);
        const range = { ...(filters.fromDate && { $gte: filters.fromDate }), ...(filters.toDate && { $lte: filters.toDate }) };
        return WasteLogModel.find({ branchId: branch.branchId, ...(Object.keys(range).length && { timestamp: range }) })
            .populate({ path: 'inventoryItem', select: 'name sku unit costPerUnit', match: branch })
            .populate({ path: 'reportedBy', select: 'name email', match: await reportEmployees(branchId) })
            .sort({ timestamp: -1 }).lean();
    }

    static async getParLevelAlerts(branchId: string) {
        return InventoryItemModel.find({ ...await reportBranch(branchId), isActive: true,
            $expr: { $lte: ['$availableQuantity', '$minThreshold'] },
        }).select('name sku unit availableQuantity minThreshold costPerUnit lastRestockedAt').sort({ availableQuantity: 1 }).lean();
    }

    static async getMultiBranchComparison(
        restaurantId: string,
        allowedBranchIds: string[],
        filters: ReportFilters,
    ) {
        const branchIds = allowedBranchIds.map(id => new Types.ObjectId(id));
        const matchQuery: any = {
            restaurantId: new Types.ObjectId(restaurantId),
            branchId: { $in: branchIds },
            orderStatus: 'COMPLETED',
            paymentStatus: 'paid',
        };
        if (filters.fromDate || filters.toDate) {
            matchQuery.createdAt = {};
            if (filters.fromDate) matchQuery.createdAt.$gte = filters.fromDate;
            if (filters.toDate) matchQuery.createdAt.$lte = filters.toDate;
        }

        return OrderModel.aggregate([
            { $match: matchQuery },
            {
                $group: {
                    _id: '$branchId',
                    totalRevenue: { $sum: '$totalAmount' },
                    orderCount: { $sum: 1 },
                    averageOrderValue: { $avg: '$totalAmount' }
                }
            },
            {
                $lookup: {
                    from: 'branches',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'branchDetails'
                }
            },
            { $unwind: { path: '$branchDetails', preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    _id: 0,
                    branchId: '$_id',
                    branchName: '$branchDetails.name',
                    totalRevenue: { $round: ['$totalRevenue', 2] },
                    orderCount: 1,
                    averageOrderValue: { $round: ['$averageOrderValue', 2] }
                }
            },
            { $sort: { totalRevenue: -1 } }
        ]);
    }

    static async getEmployeePerformanceReport(branchId: string, filters: ReportFilters) {
        const employeeFilter = await reportEmployees(branchId);
        const matchQuery = await this.buildBaseMatchQuery(branchId, filters, true);
        return OrderModel.aggregate([
            { $match: matchQuery },
            {
                $group: {
                    _id: '$createdBy',
                    totalRevenue: { $sum: '$totalAmount' },
                    ordersProcessed: { $sum: 1 },
                    avgProcessingTime: {
                        $avg: {
                            $cond: [
                                { $and: [{ $eq: [{ $type: '$chefAssignment.readyAt' }, 'date'] }, { $eq: [{ $type: '$createdAt' }, 'date'] }] },
                                { $divide: [{ $subtract: ['$chefAssignment.readyAt', '$createdAt'] }, 60000] },
                                0
                            ]
                        }
                    }
                }
            },
            {
                $lookup: {
                    from: UserModel.collection.name,
                    pipeline: [{ $match: employeeFilter }, { $project: { name: 1, email: 1, role: 1 } }],
                    localField: '_id',
                    foreignField: '_id',
                    as: 'employeeDetails'
                }
            },
            { $unwind: { path: '$employeeDetails', preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    _id: 0,
                    employeeId: '$employeeDetails._id',
                    name: '$employeeDetails.name',
                    role: '$employeeDetails.role',
                    totalRevenue: { $round: ['$totalRevenue', 2] },
                    ordersProcessed: 1,
                    avgProcessingTimeMinutes: { $round: ['$avgProcessingTime', 1] }
                }
            },
            { $sort: { totalRevenue: -1 } }
        ]);
    }
    
    static async getInventoryBatchReport(branchId: string) {
    return InventoryItemModel.aggregate([
        { $match: { branchId: new Types.ObjectId(branchId), isActive: true } },
        { $unwind: '$stockBatches' },
        { $match: { 'stockBatches.status': 'ACTIVE' } },
        {
            $project: {
                name: 1,
                sku: 1,
                batchId: '$stockBatches._id',
                remainingQty: '$stockBatches.remainingQty',
                costPrice: '$stockBatches.costPrice',
                createdAt: '$stockBatches.createdAt',
                totalValue: { $multiply: ['$stockBatches.remainingQty', '$stockBatches.costPrice'] }
            }
        },
        { $sort: { createdAt: 1 } } // Oldest batches first
    ]);
}
// note:test code 
// backend/src/modules/reports/reports.service.ts

// static async getFraudReport(branchId: string, filters: any) {
//         const branchObjId = new Types.ObjectId(branchId);
        
//         const startWindow = filters.fromDate ? new Date(filters.fromDate) : new Date(new Date().setUTCHours(0,0,0,0));
//         const endWindow = filters.toDate ? new Date(filters.toDate) : new Date(new Date().setUTCHours(23,59,59,999));

//         // 1. Fetch Suspicious Order Discounts (> 25% price drop)
//         const suspiciousDiscounts = await OrderModel.aggregate([
//             {
//                 $match: {
//                     branchId: branchObjId,
//                     createdAt: { $gte: startWindow, $lte: endWindow },
//                     discountAmount: { $gt: 0 }
//                 }
//             },
//             {
//                 $addFields: {
//                     // Calculate discount ratio dynamically if not saved directly
//                     discountRatio: { 
//                         $cond: [
//                             { $gt: ['$subTotal', 0] }, 
//                             { $divide: ['$discountAmount', '$subTotal'] }, 
//                             0
//                         ] 
//                     }
//                 }
//             },
//             {
//                 $match: {
//                     discountRatio: { $gte: 0.25 } // Threshold: Flag 25% or higher reductions
//                 }
//             },
//             {
//                 $lookup: {
//                     from: 'users',
//                     let: { waiterId: { $toObjectId: '$waiterFlow.createdBy' } },
//                     pipeline: [
//                         { $match: { $expr: { $eq: ['$_id', '$$waiterId'] } } },
//                         { $project: { name: 1, role: 1 } }
//                     ],
//                     as: 'creatorDetails'
//                 }
//             },
//             { $unwind: { path: '$creatorDetails', preserveNullAndEmptyArrays: true } },
//             { $sort: { createdAt: -1 } }
//         ]);

//         // 2. Fetch general high-risk system logs
//         const targetActions = ['PRICE_OVERRIDE', 'MENU_ITEM_MODIFIED', 'VOIDED_TRANSACTION', 'ORDER_STATUS_UPDATED'];
//         const genericLogs = await AuditLogModel.find({
//             branch: branchObjId,
//             timestamp: { $gte: startWindow, $lte: endWindow },
//             action: { $in: targetActions }
//         })
//         .populate('performedBy', 'name role email')
//         .sort({ timestamp: -1 })
//         .lean();

//         return {
//             suspiciousDiscounts: suspiciousDiscounts || [], // Hardened fallback guarantee
//             logs: genericLogs || []
//         };
//     }
// static async getCashDrawerReport(branchId: string, filters: any) {
//         const branchObjId = new Types.ObjectId(branchId);
        
//         // Setup daily operational boundary context
//         const startWindow = filters.fromDate || new Date(new Date().setUTCHours(0,0,0,0));
//         const endWindow = filters.toDate || new Date(new Date().setUTCHours(23,59,59,999));

//         // 1. Compute all realized hard currency inflows via Completed COD/CASH tickets
//         const cashSalesAggregation = await OrderModel.aggregate([
//             {
//                 $match: {
//                     branchId: branchObjId,
//                     paymentMethod: { $in: ['CASH', 'COD'] },
//                     isPaid: true,
//                     paidAt: { $gte: startWindow, $lte: endWindow }
//                 }
//             },
//             {
//                 $group: {
//                     _id: null,
//                     totalCashRevenue: { $sum: '$totalAmount' },
//                     cashOrderCount: { $sum: 1 }
//                 }
//             }
//         ]);

//         // 2. Fetch the transaction records for tracking cash-out actions or manual ledger drops
//         const realizationLogs = await AuditLogModel.find({
//             branch: branchObjId,
//             timestamp: { $gte: startWindow, $lte: endWindow },
//             resourceType: 'PAYMENT',
//             action: 'PAYMENT_SUCCESSFUL'
//         })
//         .populate('performedBy', 'name email role')
//         .sort({ timestamp: -1 })
//         .lean();

//         const cashSalesData = cashSalesAggregation[0] || { totalCashRevenue: 0, cashOrderCount: 0 };
        
//         // Default base currency pool initialized in the morning (Rs. 5000)
//         // If you have a separate ShiftSession model, replace this fallback with session.openingFloat
//         const openingFloatBaseline = 5000; 
//         const expectedDrawerTotal = openingFloatBaseline + cashSalesData.totalCashRevenue;

//         return {
//             timeFrame: { start: startWindow, end: endWindow },
//             openingFloat: openingFloatBaseline,
//             totalCashSales: Math.round(cashSalesData.totalCashRevenue * 100) / 100,
//             cashOrderCount: cashSalesData.cashOrderCount,
//             expectedDrawerTotal: Math.round(expectedDrawerTotal * 100) / 100,
//             recentCashLogs: realizationLogs.slice(0, 15) // Top 15 verification logs
//         };
//     }
    
}