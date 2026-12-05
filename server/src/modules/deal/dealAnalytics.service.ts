import { Types } from 'mongoose';
import { AuthorizationScope, workforceBranchFilter } from '../../utils/authorizationScope';
import Order from '../order/order.model';
import Deal from './deal.model';
import Branch from '../../models/Branch';
import Product from '../product/product.model';
import { IDeal } from './deal.types';
import { DealRepository } from './deal.repository';

interface Totals {
    totalUsed: number; totalOrders: number; totalRevenue: number; knownCost: number; uncostedUnits: number;
}
interface Sale extends Totals { _id: { deal: Types.ObjectId; branch: Types.ObjectId } }
const empty = (): Totals => ({ totalUsed: 0, totalOrders: 0, totalRevenue: 0, knownCost: 0, uncostedUnits: 0 });
function add(totals: Totals, sale: Totals) {
    totals.totalUsed += sale.totalUsed;
    totals.totalOrders += sale.totalOrders;
    totals.totalRevenue += sale.totalRevenue;
    totals.knownCost += sale.knownCost;
    totals.uncostedUnits += sale.uncostedUnits;
}
function metrics({ knownCost, ...totals }: Totals) {
    return { ...totals, totalCost: totals.uncostedUnits ? null : knownCost,
        totalProfit: totals.uncostedUnits ? null : totals.totalRevenue - knownCost };
}

export class DealAnalyticsService {
    private static async sales(scope: AuthorizationScope, dealIds: Types.ObjectId[]) {
        const branches = workforceBranchFilter(scope).branchId.$in.map(id => new Types.ObjectId(id));
        return Order.aggregate<Sale>([
            { $match: { restaurantId: new Types.ObjectId(scope.restaurantId), branchId: { $in: branches },
                paymentStatus: 'paid', orderStatus: { $ne: 'CANCELLED' } } },
            { $unwind: '$items' },
            { $match: { $or: [{ 'items.dealId': { $in: dealIds } }, { 'items.isDeal': true, 'items.menuItem': { $in: dealIds } }] } },
            { $group: { _id: { order: '$_id', branch: '$branchId', deal: { $ifNull: ['$items.dealId', '$items.menuItem'] } },
                units: { $sum: '$items.quantity' }, revenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } },
                cost: { $sum: { $multiply: ['$items.quantity', { $ifNull: ['$items.dealUnitCost', 0] }] } },
                unknown: { $sum: { $cond: [{ $isNumber: '$items.dealUnitCost' }, 0, '$items.quantity'] } } } },
            { $group: { _id: { deal: '$_id.deal', branch: '$_id.branch' }, totalOrders: { $sum: 1 },
                totalUsed: { $sum: '$units' }, totalRevenue: { $sum: '$revenue' }, knownCost: { $sum: '$cost' },
                uncostedUnits: { $sum: '$unknown' } } },
        ]);
    }

    static async present(scope: AuthorizationScope, deals: IDeal[]) {
        const canViewProfit = scope.role === 'admin' || scope.permissions.includes('deal.view_profit');
        const byDeal = new Map<string, Totals>();
        const branches = workforceBranchFilter(scope).branchId;
        const [sales, products] = await Promise.all([
            this.sales(scope, deals.map(d => d._id)),
            Product.find({ _id: { $in: deals.flatMap(d => d.items.map(i => i.productId)) },
                restaurantId: scope.restaurantId, branchId: branches })
                .select(canViewProfit ? 'name image.url price branchId costPrice' : 'name image.url price branchId').lean(),
        ]);
        const productMap = new Map(products.map(product => [String(product._id), product]));
        for (const row of sales) {
            const key = String(row._id.deal);
            const totals = byDeal.get(key) ?? empty();
            add(totals, row);
            byDeal.set(key, totals);
        }
        return deals.map(deal => {
            const data = deal.toObject<IDeal>();
            const totals = metrics(byDeal.get(String(deal._id)) ?? empty());
            const branchIds = data.branchIds.filter(id => branches.$in.includes(String(id)));
            const items = data.items.flatMap(item => {
                const product = productMap.get(String(item.productId));
                return product && branchIds.some(id => id.equals(product.branchId))
                    ? [{ ...item, productId: product }] : [];
            });
            return { ...data, ...totals, branchIds, items, costPrice: canViewProfit ? data.costPrice : undefined,
                profitAmount: canViewProfit ? data.profitAmount : undefined, profitPercentage: canViewProfit ? data.profitPercentage : undefined,
                totalCost: canViewProfit ? totals.totalCost : undefined, totalProfit: canViewProfit ? totals.totalProfit : undefined };
        });
    }

    static async getDealAnalytics(scope: AuthorizationScope) {
        const deals = await Deal.find(DealRepository.managementScope(scope)).select('name type sellingPrice branchIds').lean();
        const branches = await Branch.find({ _id: workforceBranchFilter(scope).branchId, restaurantId: scope.restaurantId })
            .select('name').lean();
        const byDeal = new Map<string, Totals>(), byBranch = new Map<string, Totals>();
        const overall = empty();
        for (const sale of await this.sales(scope, deals.map(d => d._id))) {
            const deal = String(sale._id.deal), branch = String(sale._id.branch);
            const d = byDeal.get(deal) ?? empty(), b = byBranch.get(branch) ?? empty();
            add(overall, sale);
            add(d, sale);
            add(b, sale);
            byDeal.set(deal, d);
            byBranch.set(branch, b);
        }
        const topSellingDeals = deals.map(d => ({ _id: d._id, name: d.name, type: d.type, sellingPrice: d.sellingPrice,
            ...metrics(byDeal.get(String(d._id)) ?? empty()) })).sort((a,b) => b.totalUsed - a.totalUsed).slice(0,5);
        const branchPerformance = branches.map(b => ({ branchId: b._id, branchName: b.name,
            dealsCount: deals.filter(d => d.branchIds.some(id => id.equals(b._id))).length,
            ...metrics(byBranch.get(String(b._id)) ?? empty()) })).sort((a,b) => b.totalRevenue - a.totalRevenue);
        return { overall: { totalDeals: deals.length, ...metrics(overall) }, topSellingDeals, branchPerformance };
    }
}
