import { Types } from 'mongoose';
import AppError from '../../utils/AppError';
import DealModel from './deal.model';
import MenuItemModel from '../product/product.model';
import BranchModel from '../../models/Branch';

export class DealPricingService {
    /**
     * Validates if a deal is currently active, within date range, day-of-week, and time slot.
     * Also checks if all products in the deal are currently available in the branch.
     */
    static async validateDealAvailability(dealId: string, branchId: string): Promise<boolean> {
        const deal = await DealModel.findOne({ _id: new Types.ObjectId(dealId), isDeleted: false });
        if (!deal) {
            throw new AppError('Deal not found', 404);
        }

        if (deal.status !== 'ACTIVE') {
            const expired = deal.status === 'EXPIRED';
            throw new AppError(
                expired ? 'This deal has expired' : 'This deal is currently inactive',
                409,
                expired ? 'DEAL_EXPIRED' : 'DEAL_UNAVAILABLE',
            );
        }

        // Branch check
        const normalizedBranchId = branchId?.toString();
        const branch = await BranchModel.findById(normalizedBranchId).select('restaurantId');
        if (!branch || branch.restaurantId.toString() !== deal.restaurantId.toString()) {
            throw new AppError('This deal is not available in the selected branch', 409, 'DEAL_UNAVAILABLE');
        }
        const hasBranch = (deal.branchIds || []).some((b: any) => {
            const storedBranchId = b?.toString?.() || String(b);
            return storedBranchId === normalizedBranchId;
        });
        if (!hasBranch) {
            throw new AppError('This deal is not available in the selected branch', 409, 'DEAL_UNAVAILABLE');
        }

        const now = new Date();

        // Date range check
        if (deal.startDate && now < deal.startDate) {
            throw new AppError('This deal has not started yet', 409, 'DEAL_NOT_STARTED');
        }
        if (deal.endDate && now >= deal.endDate) {
            // Automatically mark as expired in DB
            deal.status = 'EXPIRED';
            await deal.save();
            throw new AppError('This deal has expired', 409, 'DEAL_EXPIRED');
        }

        // Days of week check (0 = Sunday, 1 = Monday, etc.)
        if (deal.daysOfWeek && deal.daysOfWeek.length > 0) {
            const currentDay = now.getDay();
            if (!deal.daysOfWeek.includes(currentDay)) {
                throw new AppError('This deal is not active on this day of the week', 409, 'DEAL_UNAVAILABLE');
            }
        }

        // Time slot check
        if (deal.startTime && deal.endTime) {
            const currentHours = now.getHours();
            const currentMinutes = now.getMinutes();
            const currentTimeMinutes = currentHours * 60 + currentMinutes;

            const [startH, startM] = deal.startTime.split(':').map(Number);
            const [endH, endM] = deal.endTime.split(':').map(Number);

            const startTimeMinutes = startH * 60 + startM;
            const endTimeMinutes = endH * 60 + endM;

            if (currentTimeMinutes < startTimeMinutes || currentTimeMinutes >= endTimeMinutes) {
                throw new AppError(`This deal is only valid between ${deal.startTime} and ${deal.endTime}`, 409, 'DEAL_UNAVAILABLE');
            }
        }

        // Product availability check
        if (deal.items && deal.items.length > 0) {
            const productIds = deal.items.map(item => item.productId);
            const products = await MenuItemModel.find({
                _id: { $in: productIds },
                restaurantId: deal.restaurantId,
                branchId: new Types.ObjectId(branchId),
                isAvailable: true,
                maxAvailable: { $gt: 0 },
            });

            if (products.length !== new Set(productIds.map((id) => id.toString())).size) {
                throw new AppError('One or more items in this deal are currently out of stock or unavailable', 409, 'OUT_OF_STOCK');
            }
            const productMap = new Map(products.map((product) => [product._id.toString(), product]));
            if (deal.items.some((dealItem) =>
                (productMap.get(dealItem.productId.toString())?.maxAvailable ?? 0) < dealItem.quantity
            )) {
                throw new AppError('There is not enough stock to fulfill this deal.', 409, 'OUT_OF_STOCK');
            }
        }

        return true;
    }

    /**
     * Calculates the price, cost, and discount for a deal.
     */
    static async calculateDealPrice(dealId: string, quantity: number = 1) {
        const deal = await DealModel.findOne({ _id: new Types.ObjectId(dealId), isDeleted: false });
        if (!deal) {
            throw new AppError('Deal not found', 404);
        }

        const basePrice = deal.sellingPrice * quantity;
        const baseCost = deal.costPrice * quantity;
        const profit = basePrice - baseCost;

        return {
            dealId: deal._id,
            name: deal.name,
            type: deal.type,
            quantity,
            sellingPrice: deal.sellingPrice,
            totalSellingPrice: basePrice,
            totalCost: baseCost,
            totalProfit: profit,
            discountType: deal.type,
            discountValue: deal.discountValue || 0
        };
    }

    /**
     * Expands deal items into standard products/menu items.
     * This is used by POS, Online, and Mobile to compute ingredient requirements
     * and perform stock reservations/deductions.
     * 
     * Input: Array of items. If `isDeal` is true, we look up the deal and expand it.
     */
    static async expandDealItems(
        items: Array<{ menuItemId: string; quantity: number; isDeal?: boolean; price?: number }>,
        branchId: string
    ): Promise<Array<{ menuItemId: string; quantity: number; name: string; price: number; image: string; isDeal?: boolean; dealId?: string }>> {
        const expanded: Array<{ menuItemId: string; quantity: number; name: string; price: number; image: string; isDeal?: boolean; dealId?: string }> = [];

        for (const item of items) {
            if (item.isDeal) {
                // Fetch the deal
                const deal = await DealModel.findOne({ _id: new Types.ObjectId(item.menuItemId), isDeleted: false })
                    .populate('items.productId')
                    .exec();

                if (!deal) {
                    throw new AppError(`Deal not found: ${item.menuItemId}`, 404);
                }

                // Check deal validity
                await this.validateDealAvailability(deal._id.toString(), branchId);

                const unitPrice = Number(deal.sellingPrice || 0);

                const existingDealLine = expanded.find(x => x.dealId === deal._id.toString());
                if (existingDealLine) {
                    existingDealLine.quantity += item.quantity;
                } else {
                    expanded.push({
                        menuItemId: deal._id.toString(),
                        quantity: item.quantity,
                        name: deal.name,
                        price: unitPrice,
                        image: deal.image?.url || '',
                        isDeal: true,
                        dealId: deal._id.toString(),
                    });
                }
            } else {
                // Fetch the menuItem to ensure it is valid
                const product = await MenuItemModel.findById(item.menuItemId);
                if (!product) {
                    throw new AppError(`Product not found: ${item.menuItemId}`, 404);
                }

                const existing = expanded.find(x => x.menuItemId === item.menuItemId);
                if (existing) {
                    existing.quantity += item.quantity;
                } else {
                    expanded.push({
                        menuItemId: item.menuItemId,
                        quantity: item.quantity,
                        name: product.name,
                        price: item.price ?? product.price,
                        image: product.image?.url || ''
                    });
                }
            }
        }

        return expanded;
    }
}
