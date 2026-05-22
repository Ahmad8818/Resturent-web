import { z } from 'zod';

export const upsertRecipeSchema = z.object({
    productId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Product ID format'),
    ingredients: z.array(z.object({
        inventoryItemId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Inventory Item ID format'),
        quantityRequired: z.number().positive('Quantity must be greater than zero'),
        isOptional: z.boolean().optional(),
    })).min(1, 'Recipe must have at least one ingredient')
});

export const getRecipeSchema = z.object({
    productId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Product ID format'),
});

export const updateRecipeSchema = z.object({
    ingredients: z.array(z.object({
        inventoryItemId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Inventory Item ID format'),
        quantityRequired: z.number().positive('Quantity must be greater than zero'),
        isOptional: z.boolean().optional(),
    })).min(1, 'Recipe must have at least one ingredient')
});

