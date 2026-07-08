import { ClientSession, Types } from 'mongoose';
import AppError from '../../utils/AppError';
import { DealRepository } from './deal.repository';
import { IDeal, CreateDealInput, UpdateDealInput, DealQueryFilters } from './deal.types';
import type { IOrder, IOrderItem } from '../order/order.model';
import MenuItemModel from '../product/product.model';
import { uploadImage, deleteImage } from '../../services/cloudinaryService';

export class DealService {
    /**
     * Helper to validate branches and tenant scope of the user
     */
    private static validateBranchOwnership(user: any, branchIds: string[], restaurantId: string) {
        if (user.role === 'admin') return;

        // Ensure user belongs to the target restaurant
        if (!user.restaurantId || user.restaurantId.toString() !== restaurantId) {
            throw new AppError('Access denied: Restaurant tenant mismatch', 403);
        }

        // Managers: if branch-scoped, can only assign to their own branch
        if (user.role === 'manager' && user.managerScope === 'branch') {
            const hasForeignBranch = branchIds.some(bId => bId !== user.branchId?.toString());
            if (hasForeignBranch) {
                throw new AppError('Access denied: Managers can only manage deals for their assigned branch', 403);
            }
        }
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
        const deals = await DealRepository.findByIds(dealIds, session);
        const dealMap = new Map(deals.map((deal) => [deal._id.toString(), deal]));

        for (const orderItem of dealItems) {
            const dealId = orderItem.dealId ? orderItem.dealId.toString() : orderItem.menuItem.toString();
            const deal = dealMap.get(dealId);
            if (!deal) continue;

            const quantity = Number(orderItem.quantity ?? 1);
            const lineRevenue = Number(orderItem.price ?? deal.sellingPrice) * quantity;
            const lineCost = Number(deal.costPrice ?? 0) * quantity;
            const lineProfit = lineRevenue - lineCost;

            await DealRepository.incrementUsage(
                dealId,
                quantity,
                lineRevenue,
                lineCost,
                lineProfit,
                session
            );
        }
    }

    static async createDeal(user: any, input: CreateDealInput, imageBuffer?: Buffer): Promise<IDeal> {
        // const restaurantId = user.restaurantId ? user.restaurantId.toString() : input.restaurantId;
        // const restaurantId = process.env.restaurantId
        const restaurantId = process.env.DEFAULT_RESTAURANT_ID;
        if (!restaurantId) {
            throw new AppError('Restaurant ID is required', 400);
        }

        this.validateBranchOwnership(user, input.branchIds, restaurantId);

        let costPrice = 0;
        if (input.items && input.items.length > 0) {
            costPrice = await this.validateProductsAndCalculateCost(input.items, restaurantId, input.branchIds);
        }

        const { profitAmount, profitPercentage } = this.calculateProfitMetrics(input.sellingPrice, costPrice);

        let imageData;
        if (imageBuffer) {
            imageData = await uploadImage(imageBuffer, 'deals');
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
            createdBy: new Types.ObjectId(user._id)
        };

        return DealRepository.create(dealData);
    }

    static async updateDeal(id: string, user: any, input: UpdateDealInput, imageBuffer?: Buffer): Promise<IDeal | null> {
        const deal = await DealRepository.findByIdRaw(id);
        if (!deal) {
            throw new AppError('Deal not found', 404);
        }

        const restaurantId = deal.restaurantId.toString();
        const branchIds = input.branchIds || deal.branchIds.map(b => b.toString());

        this.validateBranchOwnership(user, branchIds, restaurantId);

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
            if (deal.image?.public_id) {
                await deleteImage(deal.image.public_id);
            }
            imageData = await uploadImage(imageBuffer, 'deals');
        }

        const updateData: Record<string, any> = {
            ...input,
            costPrice,
            profitAmount,
            profitPercentage,
            image: imageData,
            updatedBy: new Types.ObjectId(user._id)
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

        return DealRepository.updateById(id, updateData);
    }

    static async deleteDeal(id: string, user: any): Promise<IDeal | null> {
        const deal = await DealRepository.findByIdRaw(id);
        if (!deal) {
            throw new AppError('Deal not found', 404);
        }

        this.validateBranchOwnership(user, deal.branchIds.map(b => b.toString()), deal.restaurantId.toString());

        if (deal.image?.public_id) {
            await deleteImage(deal.image.public_id);
        }

        return DealRepository.softDeleteById(id, user._id);
    }

    static async getDeals(filters: DealQueryFilters, user: any, branchIdFromHeader?: string) {
        // const restaurantId = user.restaurantId ? user.restaurantId.toString() : '';
        const restaurantId = process.env.DEFAULT_RESTAURANT_ID;

        if (!restaurantId && user.role !== 'admin') {
            throw new AppError('User must be associated with a restaurant tenant', 403);
        }

        // Apply RBAC filters & scoped branch filtering
        const listFilters: any = { restaurantId };

        if (user.role === 'manager' && user.managerScope === 'branch') {
            listFilters.branchId = user.branchId?.toString();
        } else if (branchIdFromHeader && branchIdFromHeader !== 'all') {
            listFilters.branchId = branchIdFromHeader;
        } else if (filters.branchId) {
            listFilters.branchId = filters.branchId;
        }

        if (filters.status) listFilters.status = filters.status;
        if (filters.type) listFilters.type = filters.type;
        if (filters.startDate) listFilters.startDate = filters.startDate;
        if (filters.endDate) listFilters.endDate = filters.endDate;
        if (filters.search) listFilters.search = filters.search;

        const page = typeof filters.page === 'number' ? filters.page : 1;
        const limit = typeof filters.limit === 'number' ? filters.limit : 10;

        return DealRepository.list(listFilters, page, limit);
    }

    static async getDealById(id: string, user: any): Promise<IDeal | null> {
        const deal = await DealRepository.findById(id);
        if (!deal) {
            throw new AppError('Deal not found', 404);
        }

        if (user.role !== 'admin') {
            this.validateBranchOwnership(user, deal.branchIds.map(b => b.toString()), deal.restaurantId.toString());
        }

        return deal;
    }

    static async activateDeal(id: string, user: any): Promise<IDeal | null> {
        const deal = await DealRepository.findByIdRaw(id);
        if (!deal) {
            throw new AppError('Deal not found', 404);
        }

        this.validateBranchOwnership(user, deal.branchIds.map(b => b.toString()), deal.restaurantId.toString());

        return DealRepository.updateById(id, { status: 'ACTIVE', updatedBy: new Types.ObjectId(user._id) });
    }

    static async deactivateDeal(id: string, user: any): Promise<IDeal | null> {
        const deal = await DealRepository.findByIdRaw(id);
        if (!deal) {
            throw new AppError('Deal not found', 404);
        }

        this.validateBranchOwnership(user, deal.branchIds.map(b => b.toString()), deal.restaurantId.toString());

        return DealRepository.updateById(id, { status: 'INACTIVE', updatedBy: new Types.ObjectId(user._id) });
    }
}
