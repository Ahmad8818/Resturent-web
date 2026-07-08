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


    const filter:any = {
        branchId: new Types.ObjectId(branchId),
        isAvailable:true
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
        const filter = enforceBranchScope({}, user, branchId, restaurantId);
        const items = await MenuRepository.findFeatured(filter);
        return { items, results: items.length };
    }

    static async getDealsItems(user: any, branchId?: string, restaurantId?: string) {
        const restaurantIdValue = restaurantId || (user?.restaurantId ? user.restaurantId.toString() : undefined);
        const branchIdValue = branchId || (user?.branchId ? user.branchId.toString() : undefined);

        const query: any = {
            isDeleted: false,
            status: 'ACTIVE'
        };

        if (restaurantIdValue) {
            query.restaurantId = new Types.ObjectId(restaurantIdValue);
        }

        if (branchIdValue) {
            query.branchIds = new Types.ObjectId(branchIdValue);
        }

        const deals = await DealModel.find(query)
            .populate('items.productId')
            .sort({ createdAt: -1 })
            .lean();

        const items = deals.map((deal: any) => {
            const originalPrice = deal.items?.reduce((sum: number, item: any) => {
                const productPrice = Number(item.productId?.price ?? 0);
                return sum + productPrice * Number(item.quantity ?? 1);
            }, 0);

            return {
                _id: deal._id,
                name: deal.name,
                description: deal.description,
                price: originalPrice || deal.sellingPrice,
                category: 'Deals',
                image: deal.image || { url: '', public_id: '' },
                ingredients: [],
                isVegetarian: false,
                averageRating: Number(deal.averageRating ?? 0),
                ratingsQuantity: Number(deal.ratingsQuantity ?? 0),
                isAvailable: true,
                maxAvailable: 999,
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
        const filter = enforceBranchScope({ _id: id }, user, branchId);
        const item = await MenuRepository.findOne(filter);
        if (!item || !item.isAvailable) throw new AppError('Menu item not found.', 404);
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