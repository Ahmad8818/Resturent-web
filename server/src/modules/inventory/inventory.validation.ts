// import { z } from 'zod';

// export const addInventorySchema = z.object({
//     name: z.string().min(2, 'Name is too short').max(100),
//     sku: z.string().min(2, 'SKU is too short').max(50),
//     unit: z.enum(['g', 'kg', 'ml', 'l', 'piece']),
//     quantity: z.number().min(0, 'Quantity cannot be negative'),
//     minThreshold: z.number().min(0).default(10),
//     costPerUnit: z.number().min(0).default(0),
// });

// export const updateInventorySchema = z.object({
//     name: z.string().min(2, 'Name is too short').max(100).optional(),
//     sku: z.string().min(2, 'SKU is too short').max(50).optional(),
//     unit: z.enum(['g', 'kg', 'ml', 'l', 'piece']).optional(),
//     quantity: z.number().min(0, 'Quantity cannot be negative').optional(),
//     minThreshold: z.number().min(0).optional(),
//     costPerUnit: z.number().min(0).optional(),
// });

// export const restockInventorySchema = z.object({
//     addedQuantity: z.number().positive('Restock quantity must be positive'),
//     inputUnit: z.enum(['g', 'kg', 'ml', 'l', 'piece']),
// });

// export const deductInventorySchema = z.object({
//     deductedQuantity: z.number().positive('Deducted quantity must be positive'),
//     inputUnit: z.enum(['g', 'kg', 'ml', 'l', 'piece']),
// });

// export const inventoryIdParamSchema = z.object({
//     id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format'),
// });

// export const restockBatchSchema = z.object({
//     productId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Product ID format'),
//     quantity: z.number().positive('Quantity must be greater than 0'),
//     costPrice: z.number().positive('Cost price must be greater than 0'),
//     supplier: z.string().optional(),
//     invoiceId: z.string().optional(),
//     expiryDate: z.string().optional(),
//     inputUnit: z.enum(['g', 'kg', 'ml', 'l', 'piece']).optional(),
// });

// export const wastageSchema = z.object({
//     inventoryItemId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Inventory Item ID format'),
//     quantity: z.number().positive('Quantity must be greater than 0'),
//     reason: z.string().min(3, 'Reason must be at least 3 characters'),
//     inputUnit: z.enum(['g', 'kg', 'ml', 'l', 'piece']).optional(),
// });


// note: test code 

import { z } from 'zod';

const mongoIdSchema = z
  .string()
  .length(24, 'Invalid ID: Must be exactly 24 characters.')
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format.');

const expiryDateSchema = z
  .string()
  .optional()
  .or(z.literal(''))
  .transform((value) => {
    if (!value) return undefined;
    return new Date(value);
  });

export const addInventorySchema = z.object({
  name: z.string().min(2, 'Name is too short').max(100),
  sku: z.string().min(2, 'SKU is too short').max(50),
  unit: z.enum(['g', 'kg', 'ml', 'l', 'piece']),
  quantity: z.coerce.number().min(0, 'Quantity cannot be negative'),
  minThreshold: z.coerce.number().min(0).default(10),
  costPerUnit: z.coerce.number().min(0).default(0),
});

export const updateInventorySchema = z.object({
  name: z.string().min(2, 'Name is too short').max(100).optional(),
  sku: z.string().min(2, 'SKU is too short').max(50).optional(),
  unit: z.enum(['g', 'kg', 'ml', 'l', 'piece']).optional(),
  quantity: z.coerce.number().min(0, 'Quantity cannot be negative').optional(),
  minThreshold: z.coerce.number().min(0).optional(),
  costPerUnit: z.coerce.number().min(0).optional(),
});

export const restockInventorySchema = z.object({
  addedQuantity: z.coerce.number().positive('Restock quantity must be positive'),
  inputUnit: z.enum(['g', 'kg', 'ml', 'l', 'piece']),
});

export const deductInventorySchema = z.object({
  deductedQuantity: z.coerce.number().positive('Deducted quantity must be positive'),
  inputUnit: z.enum(['g', 'kg', 'ml', 'l', 'piece']),
});

export const inventoryIdParamSchema = z.object({
  id: mongoIdSchema,
});

export const restockBatchSchema = z.object({
  productId: mongoIdSchema,
  quantity: z.coerce.number().positive('Quantity must be greater than 0'),
  costPrice: z.coerce.number().positive('Cost price must be greater than 0'),
  supplier: z.string().optional(),
  invoiceId: z.string().optional(),
  expiryDate: expiryDateSchema,
  inputUnit: z.enum(['g', 'kg', 'ml', 'l', 'piece']).optional(),
});

export const wastageSchema = z.object({
  inventoryItemId: mongoIdSchema,
  quantity: z.coerce.number().positive('Quantity must be greater than 0'),
  reason: z.string().min(3, 'Reason must be at least 3 characters'),
  inputUnit: z.enum(['g', 'kg', 'ml', 'l', 'piece']).optional(),
});

export const batchParamSchema = z.object({
  batchId: mongoIdSchema,
});

export const expiringItemsQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(365).default(7),
});

export type AddInventoryInput = z.infer<typeof addInventorySchema>;
export type UpdateInventoryInput = z.infer<typeof updateInventorySchema>;
export type RestockBatchInput = z.infer<typeof restockBatchSchema>;
export type WastageInput = z.infer<typeof wastageSchema>;
