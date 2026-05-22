import { z } from 'zod';

export const addInventorySchema = z.object({
    name: z.string().min(2, 'Name is too short').max(100),
    sku: z.string().min(2, 'SKU is too short').max(50),
    unit: z.enum(['g', 'kg', 'ml', 'l', 'piece']),
    quantity: z.number().min(0, 'Quantity cannot be negative'),
    minThreshold: z.number().min(0).default(10),
    costPerUnit: z.number().min(0).default(0),
});

export const updateInventorySchema = z.object({
    name: z.string().min(2, 'Name is too short').max(100).optional(),
    sku: z.string().min(2, 'SKU is too short').max(50).optional(),
    unit: z.enum(['g', 'kg', 'ml', 'l', 'piece']).optional(),
    quantity: z.number().min(0, 'Quantity cannot be negative').optional(),
    minThreshold: z.number().min(0).optional(),
    costPerUnit: z.number().min(0).optional(),
});

export const restockInventorySchema = z.object({
    addedQuantity: z.number().positive('Restock quantity must be positive'),
    inputUnit: z.enum(['g', 'kg', 'ml', 'l', 'piece']),
});

export const deductInventorySchema = z.object({
    deductedQuantity: z.number().positive('Deducted quantity must be positive'),
    inputUnit: z.enum(['g', 'kg', 'ml', 'l', 'piece']),
});

export const inventoryIdParamSchema = z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format'),
});


