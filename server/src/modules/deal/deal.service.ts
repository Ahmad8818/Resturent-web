import { AuthorizationScope, workforceBranchFilter } from '../../utils/authorizationScope';
import { DealAnalyticsService } from './dealAnalytics.service';
import { ClientSession, Types } from 'mongoose';
import AppError from '../../utils/AppError';
import { DealRepository } from './deal.repository';
import { IDeal, CreateDealInput, UpdateDealInput, DealQueryFilters } from './deal.types';
import type { IOrder, IOrderItem } from '../order/order.model';
import MenuItemModel from '../product/product.model';
import { uploadImage, deleteImage } from '../../services/cloudinaryService';

export class DealService {
    private static validateBranches(scope: AuthorizationScope, branchIds: string[], restaurantId?: string) {
        const allowed = workforceBranchFilter(scope).branchId.$in;
        if (!scope.restaurantId || (restaurantId && restaurantId !== scope.restaurantId)
            || !branchIds.length || branchIds.some(id => !allowed.includes(id))) {
            throw new AppError('Deal is outside the authorized restaurant or branch selection.', 403);
        }
        return scope.restaurantId;
    }

    /**
     * Helper to validate that products exist and belong to the restaurant and branches
     */
    private static async validateProductsAndCalculateCost(
        items: Array<{ productId: string; quantity: number }>,
        restaurantId: string,
        branchIds: string[]
    ): Promise<number> {
        if (!items || items.length === 0) return 0;

        const productIds = items.map(item => new Types.ObjectId(item.productId));
        const branchObjectIds = branchIds.map(id => new Types.ObjectId(id));

        // Fetch products matching the IDs, tenant, and at least one of the selected branches
        const products = await MenuItemModel.find({
            _id: { $in: productIds },
            restaurantId: new Types.ObjectId(restaurantId),
            branchId: { $in: branchObjectIds },
            isAvailable: true
        });

        if (products.length !== productIds.length) {
            throw new AppError('One or more products are invalid, unavailable, or do not belong to the selected branches/restaurant', 400);
        }

        // Calculate total food cost from the products' recipe cost prices
        let totalCost = 0;
        for (const item of items) {
            const product = products.find(p => p._id.toString() === item.productId);
            if (product) {
                // costPrice comes from the recipe module cache in MenuItemModel
                totalCost += (product.costPrice || 0) * item.quantity;
            }
        }

        return totalCost;
    }

    /**
     * Helper to calculate profit metrics
     */
    private static calculateProfitMetrics(sellingPrice: number, costPrice: number) {
        const profitAmount = sellingPrice - costPrice;
        const profitPercentage = sellingPrice > 0 ? Math.round((profitAmount / sellingPrice) * 100 * 100) / 100 : 0;
        return { profitAmount, profitPercentage };
    }

    static async recordDealUsage(order: IOrder, session?: ClientSession): Promise<void> {
        const dealItems = order.items.filter((item: IOrderItem) => item.isDeal || item.dealId);
        if (!dealItems.length) return;

        const dealIds = Array.from(
            new Set(
                dealItems
                    .map((item: IOrderItem) => item.dealId?.toString() || item.menuItem?.toString())
                    .filter(Boolean) as string[]
            )
        );
        const deals = await DealRepository.findByIds(dealIds, order.restaurantId, order.branchId, session);
        const dealMap = new Map(deals.map((deal) => [deal._id.toString(), deal]));

        for (const orderItem of dealItems) {
            const dealId = orderItem.dealId ? orderItem.dealId.toString() : orderItem.menuItem.toString();
            const deal = dealMap.get(dealId);
            if (!deal) continue;

            const quantity = Number(orderItem.quantity ?? 1);
            const lineRevenue = Number(orderItem.price ?? deal.sellingPrice) * quantity;
            const lineCost = Number(orderItem.dealUnitCost ?? deal.costPrice ?? 0) * quantity;
            const lineProfit = lineRevenue - lineCost;

            await DealRepository.incrementUsage(
                dealId, order.restaurantId, order.branchId,
                quantity,
                lineRevenue,
                lineCost,
                lineProfit,
                session
            );
        }
    }

    static async createDeal(scope: AuthorizationScope, input: CreateDealInput, imageBuffer?: Buffer) {
        const restaurantId = this.validateBranches(scope, input.branchIds, input.restaurantId);

        let costPrice = 0;
        if (input.items && input.items.length > 0) {
            costPrice = await this.validateProductsAndCalculateCost(input.items, restaurantId, input.branchIds);
        }

        const { profitAmount, profitPercentage } = this.calculateProfitMetrics(input.sellingPrice, costPrice);

        let imageData;
        if (imageBuffer) {
            imageData = await uploadImage(imageBuffer, 'deals/' + restaurantId);
        }

        const dealData = {
            ...input,
            restaurantId: new Types.ObjectId(restaurantId),
            branchIds: input.branchIds.map(id => new Types.ObjectId(id)),
            items: input.items?.map(item => ({
                productId: new Types.ObjectId(item.productId),
                quantity: item.quantity,
                isFree: item.isFree || false
            })),
            costPrice,
            profitAmount,
            profitPercentage,
            image: imageData,
            createdBy: new Types.ObjectId(scope.userId)
        };

        const deal = await DealRepository.create(dealData);
        return (await DealAnalyticsService.present(scope, [deal]))[0];
    }

    static async updateDeal(id: string, scope: AuthorizationScope, input: UpdateDealInput, imageBuffer?: Buffer) {
        const deal = await DealRepository.findForUpdate(id, scope);
        if (!deal) {
            throw new AppError('Deal not found', 404);
        }

        const restaurantId = deal.restaurantId.toString();
        const branchIds = input.branchIds || deal.branchIds.map(b => b.toString());

        this.validateBranches(scope, branchIds, input.restaurantId);

        let costPrice = deal.costPrice;
        if (input.items || input.branchIds) {
            const itemsToValidate = input.items || deal.items.map(item => ({
                productId: item.productId.toString(),
                quantity: item.quantity
            }));
            costPrice = await this.validateProductsAndCalculateCost(itemsToValidate, restaurantId, branchIds);
        }

        const sellingPrice = input.sellingPrice !== undefined ? input.sellingPrice : deal.sellingPrice;
        const { profitAmount, profitPercentage } = this.calculateProfitMetrics(sellingPrice, costPrice);

        let imageData = deal.image;
        if (imageBuffer) {
            imageData = await uploadImage(imageBuffer, 'deals/' + restaurantId);
        }

        const updateData: Record<string, unknown> = {
            ...input,
            restaurantId: deal.restaurantId,
            costPrice,
            profitAmount,
            profitPercentage,
            image: imageData,
            updatedBy: new Types.ObjectId(scope.userId)
        };

        if (input.branchIds) {
            updateData.branchIds = input.branchIds.map(bId => new Types.ObjectId(bId));
        }

        if (input.items) {
            updateData.items = input.items.map(item => ({
                productId: new Types.ObjectId(item.productId),
                quantity: item.quantity,
                isFree: item.isFree || false
            }));
        }

        const updated = await DealRepository.updateById(id, scope, updateData, deal.updatedAt);
        if (!updated) throw new AppError('Deal changed. Reload before editing.', 409);
        if (imageBuffer && deal.image?.public_id?.startsWith('deals/' + restaurantId + '/')) {
            await deleteImage(deal.image.public_id);
        }
        return (await DealAnalyticsService.present(scope, [updated]))[0];
    }

    static async deleteDeal(id: string, scope: AuthorizationScope) {
        const deal = await DealRepository.updateById(id, scope, { isDeleted: true, updatedBy: scope.userId });
        if (!deal) throw new AppError('Deal not found.', 404);
        if (deal.image?.public_id?.startsWith('deals/' + scope.restaurantId + '/')) await deleteImage(deal.image.public_id);
    }

    static async getDeals(filters: DealQueryFilters, scope: AuthorizationScope) {
        const result = await DealRepository.list(filters, scope, Math.max(1, filters.page ?? 1), Math.min(100, Math.max(1, filters.limit ?? 10)));
        return { ...result, items: await DealAnalyticsService.present(scope, result.items) };
    }

    static async getDealById(id: string, scope: AuthorizationScope) {
        const deal = await DealRepository.findById(id, scope);
        if (!deal) throw new AppError('Deal not found.', 404);
        return (await DealAnalyticsService.present(scope, [deal]))[0];
    }

    static async setStatus(id: string, status: 'ACTIVE' | 'INACTIVE', scope: AuthorizationScope) {
        const deal = await DealRepository.updateById(id, scope, { status, updatedBy: scope.userId });
        if (!deal) throw new AppError('Deal not found.', 404);
        return (await DealAnalyticsService.present(scope, [deal]))[0];
    }
}
