import { Types } from 'mongoose';
import AppError from '../../utils/AppError';
import RecipeModel from './recipe.model';
import { ProductService } from '../product/product.service';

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

        const recipe = await RecipeModel.findOneAndUpdate(
            { 
                productId: new Types.ObjectId(input.productId),
                restaurantId: new Types.ObjectId(input.restaurantId),
                branchId: new Types.ObjectId(input.branchId)
            },
            {
                productId: new Types.ObjectId(input.productId),
                restaurantId: new Types.ObjectId(input.restaurantId),
                branchId: new Types.ObjectId(input.branchId),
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
        }).populate('ingredients.inventoryItemId', 'name sku unit costPerUnit');

        return recipe;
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
