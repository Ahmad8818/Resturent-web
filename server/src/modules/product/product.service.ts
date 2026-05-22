import AppError from '../../utils/AppError';
import ApiFeatures from '../../utils/apiFeatures';
import MenuItemModel from './product.model';
import { uploadImage, deleteImage } from '../../services/cloudinaryService';
import { MenuRepository } from './product.repository';
import RecipeModel from '../recipe/recipe.model';
import InventoryItemModel from '../inventory/inventory.model';
import { Types } from 'mongoose';

export class ProductService {

    static async getAllMenuItems(query: Record<string, string>) {
        // ApiFeatures wraps the Mongoose query builder — requires the raw model query
        const baseQuery = MenuItemModel.find({ isAvailable: true }).populate('category', 'name image');
        const features = new ApiFeatures(baseQuery, query)
            .filter()
            .search()
            .sort()
            .limitFields()
            .paginate();

        const items = await features.query;
        const total = await MenuRepository.countAvailable();
        return { items, total, results: items.length };
    }

    static async getFeaturedItems() {
        const items = await MenuRepository.findFeatured();
        return { items, results: items.length };
    }

    static async getDealsItems() {
        const items = await MenuRepository.findDeals();
        return { items, results: items.length };
    }

    static async getMenuItem(id: string) {
        const item = await MenuRepository.findById(id);
        if (!item || !item.isAvailable) throw new AppError('Menu item not found.', 404);
        return item;
    }

    static async createMenuItem(adminId: string, body: Record<string, unknown>, fileBuffer: Buffer) {
        const branch = await MenuRepository.findRestaurantByOwner(adminId);
        if (!branch) {
            throw new AppError('No branch found for this admin. Please contact support.', 404);
        }

        const uploadResult = await uploadImage(fileBuffer, 'restaurant/menu');

        if (typeof body.ingredients === 'string') {
            try { body.ingredients = JSON.parse(body.ingredients as string); } catch { body.ingredients = []; }
        }
        if (typeof body.tags === 'string') {
            try { body.tags = JSON.parse(body.tags as string); } catch { body.tags = []; }
        }

        return MenuRepository.create({ ...body, image: uploadResult, branchId: branch._id });
    }

    static async updateMenuItem(id: string, body: Record<string, unknown>, fileBuffer?: Buffer) {
        const item = await MenuRepository.findById(id);
        if (!item) throw new AppError('Menu item not found.', 404);

        if (fileBuffer) {
            if (item.image?.public_id) await deleteImage(item.image.public_id);
            body.image = await uploadImage(fileBuffer, 'restaurant/menu');
        }

        return MenuRepository.updateById(id, body);
    }

    static async deleteMenuItem(id: string) {
        const item = await MenuRepository.findById(id);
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
