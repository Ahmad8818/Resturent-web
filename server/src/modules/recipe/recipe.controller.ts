import { Request, Response } from 'express';
import asyncHandler from '../../utils/asyncHandler';
import { ApiResponse } from '../../utils/ApiResponse';
import { RecipeService } from './recipe.service';
import AppError from '../../utils/AppError';

export const upsertRecipe = asyncHandler(async (req: Request, res: Response) => {
    const branchIdFromHeader = (req.headers['x-branch-id'] as string) || '';
    const branchId = branchIdFromHeader || req.user?.branchId || process.env.DEFAULT_BRANCH_ID;
    const restaurantId = req.user?.restaurantId || process.env.DEFAULT_RESTAURANT_ID;
    
    const recipe = await RecipeService.upsertRecipe({
        productId: req.body.productId,
        restaurantId: restaurantId as string,
        branchId: branchId as string,
        ingredients: req.body.ingredients
    });

    res.status(200).json(new ApiResponse('Recipe saved successfully', recipe));
});

export const updateRecipe = asyncHandler(async (req: Request, res: Response) => {
    const branchIdFromHeader = (req.headers['x-branch-id'] as string) || '';
    const branchId = branchIdFromHeader || req.user?.branchId || process.env.DEFAULT_BRANCH_ID;
    const restaurantId = req.user?.restaurantId || process.env.DEFAULT_RESTAURANT_ID;
    
    // In our service logic, upsertRecipe replaces the entire recipe ingredients.
    // This maps perfectly to PATCH /recipes/:productId
    const recipe = await RecipeService.upsertRecipe({
        productId: req.params.productId as string,
        restaurantId: restaurantId as string,
        branchId: branchId as string,
        ingredients: req.body.ingredients
    });

    res.status(200).json(new ApiResponse('Recipe updated successfully', recipe));
});

export const getRecipe = asyncHandler(async (req: Request, res: Response) => {
    const branchIdFromHeader = (req.headers['x-branch-id'] as string) || '';
    const branchId = branchIdFromHeader || req.user?.branchId || process.env.DEFAULT_BRANCH_ID;
    const restaurantId = req.user?.restaurantId || process.env.DEFAULT_RESTAURANT_ID;
    
    const recipe = await RecipeService.getRecipeByProduct(
        req.params.productId as string, 
        restaurantId as string,
        branchId as string
    );

    if (!recipe) {
        throw new AppError('Recipe not found for this product', 404);
    }

    res.status(200).json(new ApiResponse('Recipe retrieved', recipe));
});

export const deleteRecipe = asyncHandler(async (req: Request, res: Response) => {
    const branchIdFromHeader = (req.headers['x-branch-id'] as string) || '';
    const branchId = branchIdFromHeader || req.user?.branchId || process.env.DEFAULT_BRANCH_ID;
    const restaurantId = req.user?.restaurantId || process.env.DEFAULT_RESTAURANT_ID;
    
    await RecipeService.deleteRecipe(
        req.params.productId as string, 
        restaurantId as string,
        branchId as string
    );

    res.status(204).json(new ApiResponse('Recipe deleted successfully', null));
});
