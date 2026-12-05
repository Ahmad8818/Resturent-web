import { Types } from 'mongoose';
import AppError from '../../utils/AppError';
import RecipeModel from './recipe.model';
import { ProductService } from '../product/product.service';
import MenuItemModel from '../product/product.model';
import InventoryItemModel from '../inventory/inventory.model';

export interface CreateRecipeInput {
    productId: string;
    restaurantId: string;
    branchId: string;
    ingredients: Array<{
        inventoryItemId: string;
        quantityRequired: number;
        isOptional?: boolean;
    }>;
}

export class RecipeService {
    
    /**
     * Creates or updates a recipe for a product.
     * Overwrites the existing recipe if one exists for the same product + branch.
     */
    static async upsertRecipe(input: CreateRecipeInput) {
        if (!input.ingredients || input.ingredients.length === 0) {
            throw new AppError('A recipe must have at least one ingredient', 400);
        }
        const inventoryIdStrings = input.ingredients.map(ingredient => ingredient.inventoryItemId);
        if (new Set(inventoryIdStrings).size !== inventoryIdStrings.length) {
            throw new AppError('Duplicate inventory ingredients are not allowed.', 400);
        }
        if (
            !Types.ObjectId.isValid(input.productId)
            || !Types.ObjectId.isValid(input.restaurantId)
            || !Types.ObjectId.isValid(input.branchId)
            || input.ingredients.some(
                ingredient => !Types.ObjectId.isValid(ingredient.inventoryItemId),
            )
        ) {
            throw new AppError('Recipe references contain invalid IDs.', 400);
        }

        const restaurantId = new Types.ObjectId(input.restaurantId);
        const branchId = new Types.ObjectId(input.branchId);
        const productId = new Types.ObjectId(input.productId);

        const product = await MenuItemModel.findOne({
            _id: productId,
            restaurantId,
            branchId,
            isAvailable: true,
        }).select('_id').lean();
        if (!product) {
            throw new AppError('Product not found or unavailable in the selected restaurant and branch.', 404);
        }

        const uniqueInventoryIds = Array.from(new Set(
            input.ingredients.map(ingredient => ingredient.inventoryItemId),
        ));
        const inventoryObjectIds = uniqueInventoryIds.map(id => new Types.ObjectId(id));
        const inventoryItems = await InventoryItemModel.find({
            _id: { $in: inventoryObjectIds },
            restaurantId,
            branchId,
            isActive: true,
        }).select('_id').lean();

        if (inventoryItems.length !== uniqueInventoryIds.length) {
            throw new AppError('One or more inventory items are invalid, inactive, or outside the selected scope.', 400);
        }

        const recipe = await RecipeModel.findOneAndUpdate(
            { 
                productId,
                restaurantId,
                branchId
            },
            {
                productId,
                restaurantId,
                branchId,
                ingredients: input.ingredients.map(i => ({
                    inventoryItemId: new Types.ObjectId(i.inventoryItemId),
                    quantityRequired: i.quantityRequired,
                    isOptional: i.isOptional || false
                }))
            },
            { new: true, upsert: true, runValidators: true }
        );

        // A new recipe changes the availability of the product
        // Fire and forget cache recalculation
        ProductService.recalculateAvailabilityForProduct(input.productId, input.branchId).catch(console.error);

        return recipe;
    }

    static async getRecipeByProduct(productId: string, restaurantId: string, branchId: string) {
        const recipe = await RecipeModel.findOne({
            productId: new Types.ObjectId(productId),
            restaurantId: new Types.ObjectId(restaurantId),
            branchId: new Types.ObjectId(branchId)
        }).lean();
        if (!recipe) return null;

        const inventoryIds = recipe.ingredients
            .map(ingredient => ingredient.inventoryItemId)
            .filter((id, index, ids) =>
                ids.findIndex(candidate => candidate.toString() === id.toString()) === index
            );
        const inventoryItems = await InventoryItemModel.find({
            _id: { $in: inventoryIds },
            restaurantId: new Types.ObjectId(restaurantId),
            branchId: new Types.ObjectId(branchId),
        }).select('_id name sku unit costPerUnit isActive').lean();
        const inventoryMap = new Map(
            inventoryItems.map(item => [item._id.toString(), item]),
        );

        return {
            ...recipe,
            ingredients: recipe.ingredients.map(ingredient => ({
                ...ingredient,
                inventoryItemId: inventoryMap.get(ingredient.inventoryItemId.toString()) || null,
            })),
        };
    }

    static async deleteRecipe(productId: string, restaurantId: string, branchId: string) {
        const result = await RecipeModel.findOneAndDelete({
            productId: new Types.ObjectId(productId),
            restaurantId: new Types.ObjectId(restaurantId),
            branchId: new Types.ObjectId(branchId)
        });

        if (result) {
            // Once deleted, the product availability defaults to uncapped (9999)
            ProductService.recalculateAvailabilityForProduct(productId, branchId).catch(console.error);
        }

        return result;
    }
}
