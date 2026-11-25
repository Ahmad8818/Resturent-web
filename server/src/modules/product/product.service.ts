import AppError from '../../utils/AppError';
import ApiFeatures from '../../utils/apiFeatures';
import MenuItemModel from './product.model';
import { uploadImage, deleteImage } from '../../services/cloudinaryService';
import { MenuRepository } from './product.repository';
import { enforceBranchScope } from '../../utils/security';
import RecipeModel from '../recipe/recipe.model';
import InventoryItemModel from '../inventory/inventory.model';
import { Types } from 'mongoose';
import DealModel from '../deal/deal.model';
import BranchModel from '../../models/Branch';

export class ProductService {

 

static async getAllMenuItems(
    query: Record<string,string>,
    user:any,
    branchId?:string
) {

    if (!branchId) {
        throw new AppError(
            "Branch id required",
            400
        );
    }

    const branch = await BranchModel.findById(branchId).select('restaurantId').lean();
    if (!branch) {
        throw new AppError('Selected branch not found.', 404);
    }

    const filter:any = {
        restaurantId: branch.restaurantId,
        branchId: new Types.ObjectId(branchId),
        isAvailable: true,
        maxAvailable: { $gt: 0 },
    };


    const baseQuery = MenuItemModel
        .find(filter)
        .populate(
            'category',
            'name image'
        );


    const features = new ApiFeatures(
        baseQuery,
        query
    )
    .filter()
    .search()
    .sort()
    .limitFields()
    .paginate();


    const items = await features.query;


    const total = await MenuItemModel.countDocuments(filter);


    return {
        items,
        total,
        results:items.length
    };
}

    static async getFeaturedItems(user: any, branchId?: string, restaurantId?: string) {
        if (!branchId || !Types.ObjectId.isValid(branchId)) {
            return { items: [], results: 0 };
        }
        const branch = await BranchModel.findById(branchId).select('restaurantId').lean();
        if (!branch || (restaurantId && branch.restaurantId.toString() !== restaurantId)) {
            return { items: [], results: 0 };
        }
        const filter = enforceBranchScope({}, user, branchId, branch.restaurantId.toString());
        const items = await MenuRepository.findFeatured(filter);
        return { items, results: items.length };
    }

    static async getDealsItems(user: any, branchId?: string, restaurantId?: string) {
        const branchIdValue = branchId || (user?.branchId ? user.branchId.toString() : undefined);
        if (!branchIdValue || !Types.ObjectId.isValid(branchIdValue)) {
            return { items: [], results: 0 };
        }

        const branch = await BranchModel.findById(branchIdValue).select('restaurantId').lean();
        const restaurantIdValue = restaurantId || user?.restaurantId?.toString() || branch?.restaurantId?.toString();
        if (!branch || !restaurantIdValue || branch.restaurantId.toString() !== restaurantIdValue) {
            return { items: [], results: 0 };
        }

        const now = new Date();
        const query: any = {
            isDeleted: false,
            status: 'ACTIVE',
            $and: [
                { $or: [{ startDate: { $exists: false } }, { startDate: null }, { startDate: { $lte: now } }] },
                { $or: [{ endDate: { $exists: false } }, { endDate: null }, { endDate: { $gt: now } }] },
            ],
        };

        query.restaurantId = new Types.ObjectId(restaurantIdValue);
        query.branchIds = new Types.ObjectId(branchIdValue);

        const deals = await DealModel.find(query)
            .populate('items.productId')
            .sort({ createdAt: -1 })
            .lean();

        const activeDeals = deals.filter((deal: any) => {
            if (deal.daysOfWeek?.length && !deal.daysOfWeek.includes(now.getDay())) return false;
            if (deal.startTime && deal.endTime) {
                const currentMinutes = now.getHours() * 60 + now.getMinutes();
                const [startHour, startMinute] = deal.startTime.split(':').map(Number);
                const [endHour, endMinute] = deal.endTime.split(':').map(Number);
                if (currentMinutes < startHour * 60 + startMinute || currentMinutes >= endHour * 60 + endMinute) return false;
            }

            return (deal.items || []).every((dealItem: any) => {
                const product = dealItem.productId;
                return product
                    && product.branchId?.toString() === branchIdValue
                    && product.restaurantId?.toString() === restaurantIdValue
                    && product.isAvailable
                    && Number(product.maxAvailable) >= Number(dealItem.quantity || 1);
            });
        });

        const items = activeDeals.map((deal: any) => {
            const originalPrice = deal.items?.reduce((sum: number, item: any) => {
                const productPrice = Number(item.productId?.price ?? 0);
                return sum + productPrice * Number(item.quantity ?? 1);
            }, 0);
            const maxAvailable = deal.items?.length
                ? Math.min(...deal.items.map((item: any) =>
                    Math.floor(Number(item.productId?.maxAvailable ?? 0) / Number(item.quantity || 1))))
                : 9999;

            return {
                _id: deal._id,
                dealId: deal._id,
                name: deal.name,
                description: deal.description,
                price: originalPrice || deal.sellingPrice,
                category: 'Deals',
                image: deal.image || { url: '', public_id: '' },
                ingredients: [],
                isVegetarian: false,
                averageRating: Number(deal.averageRating ?? 0),
                ratingsQuantity: Number(deal.ratingsQuantity ?? 0),
                isAvailable: maxAvailable > 0,
                maxAvailable,
                featured: true,
                isDeal: true,
                dealPrice: deal.sellingPrice,
                preparationTime: 0,
                tags: [
                    deal.type === 'COMBO' ? 'combo' : 'discount',
                    deal.type === 'PERCENTAGE' ? 'discount' : 'deal',
                    deal.type === 'COMBO' ? 'limited' : 'featured'
                ].filter(Boolean),
                createdAt: deal.createdAt,
                updatedAt: deal.updatedAt,
                dealMeta: {
                    type: deal.type,
                    discountValue: deal.discountValue,
                    buyQty: deal.buyQty,
                    getQty: deal.getQty,
                    branchIds: deal.branchIds,
                    items: deal.items,
                    startDate: deal.startDate,
                    endDate: deal.endDate,
                    startTime: deal.startTime,
                    endTime: deal.endTime,
                    daysOfWeek: deal.daysOfWeek,
                },
            };
        });

        return { items, results: items.length };
    }

    static async getMenuItem(id: string, user: any, branchId?: string) {
        if (!branchId || !Types.ObjectId.isValid(branchId)) {
            throw new AppError('A selected branch is required to view this product.', 400);
        }
        const branch = await BranchModel.findById(branchId).select('restaurantId').lean();
        if (!branch) throw new AppError('Selected branch not found.', 404);
        const filter = enforceBranchScope({ _id: id }, user, branchId, branch.restaurantId.toString());
        const item = await MenuRepository.findOne(filter);
        if (!item) throw new AppError('Menu item not found.', 404);
        if (!item.isAvailable || Number(item.maxAvailable ?? 0) <= 0) {
            throw new AppError('This product is currently out of stock at the selected branch.', 409, 'OUT_OF_STOCK');
        }
        return item;
    }

    static async createMenuItem(user: any, restaurantId: string | Types.ObjectId | undefined, body: Record<string, unknown>, fileBuffer: Buffer, branchId?: string) {
        if (!restaurantId) {
            throw new AppError('Restaurant context required.', 400);
        }
        if (!branchId) {
            throw new AppError('Branch context required (x-branch-id header missing).', 400);
        }

        const uploadResult = await uploadImage(fileBuffer, 'restaurant/menu');

        if (typeof body.ingredients === 'string') {
            try { body.ingredients = JSON.parse(body.ingredients as string); } catch { body.ingredients = []; }
        }
        if (typeof body.tags === 'string') {
            try { body.tags = JSON.parse(body.tags as string); } catch { body.tags = []; }
        }

        return MenuRepository.create({
            ...body,
            image: uploadResult,
            restaurantId: restaurantId,
            branchId: new Types.ObjectId(branchId)
        });
    }

    static async updateMenuItem(id: string, body: Record<string, unknown>, fileBuffer?: Buffer, user?: any, branchId?: string) {
        const filter = user ? enforceBranchScope({ _id: id }, user, branchId) : { _id: id };
        const item = await MenuRepository.findOne(filter);
        if (!item) throw new AppError('Menu item not found.', 404);

        if (fileBuffer) {
            if (item.image?.public_id) await deleteImage(item.image.public_id);
            body.image = await uploadImage(fileBuffer, 'restaurant/menu');
        }

        return MenuRepository.updateById(id, body);
    }

    static async deleteMenuItem(id: string, user?: any, branchId?: string) {
        const filter = user ? enforceBranchScope({ _id: id }, user, branchId) : { _id: id };
        const item = await MenuRepository.findOne(filter);
        if (!item) throw new AppError('Menu item not found.', 404);

        if (item.image?.public_id) await deleteImage(item.image.public_id);
        await MenuRepository.deleteById(id);
        return null;
    }

    // ─── Caching Logic for Ingredient-Based Availability ─────────────────────

    /**
     * Triggered when an inventory item is updated.
     * Finds all products that depend on this ingredient and recalculates their availability.
     */
    static async recalculateAvailabilityForIngredient(inventoryItemId: string, branchId: string): Promise<void> {
        const recipes = await RecipeModel.find({ 
            'ingredients.inventoryItemId': new Types.ObjectId(inventoryItemId),
            branchId: new Types.ObjectId(branchId) 
        });

        const productIds = recipes.map(r => r.productId.toString());
        
        for (const productId of productIds) {
            await this.recalculateAvailabilityForProduct(productId, branchId);
        }
    }

    /**
     * Calculates the maximum number of items that can be fulfilled and updates the product cache.
     */
    static async recalculateAvailabilityForProduct(productId: string, branchId: string): Promise<void> {
        const recipe = await RecipeModel.findOne({ 
            productId: new Types.ObjectId(productId), 
            branchId: new Types.ObjectId(branchId) 
        });

        if (!recipe) {
            // No recipe = uncapped availability (e.g. digital goods or non-inventory items)
            await MenuItemModel.updateOne(
                { _id: productId },
                { $set: { maxAvailable: 9999, isAvailable: true, costPrice: 0 } }
            );
            return;
        }

        // Fetch all required ingredients
        const invItemIds = recipe.ingredients.map(i => i.inventoryItemId);
        const inventoryItems = await InventoryItemModel.find({
            _id: { $in: invItemIds },
            branchId: new Types.ObjectId(branchId)
        });

        const normalizeInventoryItem = (item: any) => {
            let quantity = item.availableQuantity !== undefined ? item.availableQuantity : (item.quantity - (item.reservedQuantity || 0));
            let costPerUnit = item.costPerUnit || 0;

            if (item.unit === 'kg' || item.unit === 'l') {
                quantity = quantity * 1000;
                costPerUnit = costPerUnit / 1000;
            }

            return { quantity, costPerUnit };
        };

        const inventoryMap = new Map(inventoryItems.map(i => [
            i._id.toString(),
            normalizeInventoryItem(i).quantity
        ]));

        const costMap = new Map(inventoryItems.map(i => [
            i._id.toString(),
            normalizeInventoryItem(i).costPerUnit
        ]));

        let maxFulfillable = 999999;
        let costPrice = 0;

        for (const req of recipe.ingredients) {
            // Compute ingredient cost
            const costPerUnit = costMap.get(req.inventoryItemId.toString()) || 0;
            costPrice += req.quantityRequired * costPerUnit;

            if (req.isOptional) continue; // Optional items don't block availability

            const availableQty = inventoryMap.get(req.inventoryItemId.toString()) || 0;
            const fulfillableForThisIngredient = Math.floor(availableQty / req.quantityRequired);
            
            if (fulfillableForThisIngredient < maxFulfillable) {
                maxFulfillable = fulfillableForThisIngredient;
            }
        }

        const isAvailable = maxFulfillable > 0;

        await MenuItemModel.updateOne(
            { _id: productId },
            { $set: { maxAvailable: maxFulfillable, isAvailable: isAvailable, costPrice: costPrice } }
        );
    }
}