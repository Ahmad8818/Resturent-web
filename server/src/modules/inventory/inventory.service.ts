import { Types } from 'mongoose';
import AppError from '../../utils/AppError';
import InventoryItemModel from './inventory.model';
import { ProductService } from '../product/product.service';
import StockLogModel from '../stock/stockLog.model';
import RecipeModel from '../recipe/recipe.model';

export interface AddInventoryInput {
    name: string;
    sku: string;
    unit: 'g' | 'kg' | 'ml' | 'l' | 'piece'; // Accepts higher units from admin
    quantity: number;
    minThreshold: number;
    costPerUnit: number;
    branchId: string;
}

export interface UpdateInventoryInput {
    name?: string;
    sku?: string;
    unit?: 'g' | 'kg' | 'ml' | 'l' | 'piece';
    quantity?: number;
    minThreshold?: number;
    costPerUnit?: number;
}

export class InventoryService {
    
    /**
     * Normalizes units (kg -> g, l -> ml) so DB only stores base units.
     */
    static normalizeQuantity(quantity: number, unit: string): { quantity: number, baseUnit: 'g' | 'ml' | 'piece' } {
        if (unit === 'kg') return { quantity: quantity * 1000, baseUnit: 'g' };
        if (unit === 'l') return { quantity: quantity * 1000, baseUnit: 'ml' };
        if (unit === 'g' || unit === 'ml' || unit === 'piece') return { quantity, baseUnit: unit as any };
        throw new AppError('Invalid unit type', 400);
    }

    static normalizeCostPerUnit(costPerUnit: number, unit: string): number {
        if (unit === 'kg' || unit === 'l') {
            return costPerUnit / 1000;
        }
        return costPerUnit;
    }

    static async addInventoryItem(input: AddInventoryInput) {
        const { quantity, baseUnit } = this.normalizeQuantity(input.quantity, input.unit);
        const { quantity: normalizedThreshold } = this.normalizeQuantity(input.minThreshold, input.unit);
        const normalizedCostPerUnit = this.normalizeCostPerUnit(input.costPerUnit, input.unit);

        const item = await InventoryItemModel.create({
            name: input.name,
            sku: input.sku,
            unit: baseUnit,
            quantity: quantity,
            minThreshold: normalizedThreshold,
            costPerUnit: normalizedCostPerUnit,
            branchId: input.branchId
        });

        // Whenever inventory is created, trigger product availability cache recalculation for recipes that use this ingredient.
        ProductService.recalculateAvailabilityForIngredient(item._id.toString(), input.branchId).catch(console.error);

        return item;
    }

    static async restockItem(itemId: string, branchId: string, addedQuantity: number, inputUnit: string) {
        const { quantity: addedBaseQty } = this.normalizeQuantity(addedQuantity, inputUnit);

        const item = await InventoryItemModel.findOneAndUpdate(
            { _id: itemId, branchId },
            { 
                $inc: { quantity: addedBaseQty, availableQuantity: addedBaseQty },
                $set: { lastRestockedAt: new Date() }
            },
            { new: true }
        );

        if (!item) throw new AppError('Inventory item not found', 404);

        // Trigger cache update asynchronously
        // Fire and forget
        ProductService.recalculateAvailabilityForIngredient(item._id.toString(), branchId).catch(console.error);

        return item;
    }

    static async deductItem(itemId: string, branchId: string, deductedQuantity: number, inputUnit: string, userId: string) {
        const { quantity: deductedBaseQty } = this.normalizeQuantity(deductedQuantity, inputUnit);

        const item = await InventoryItemModel.findOneAndUpdate(
            { 
                _id: itemId, 
                branchId, 
                availableQuantity: { $gte: deductedBaseQty } 
            },
            { 
                $inc: { quantity: -deductedBaseQty, availableQuantity: -deductedBaseQty }
            },
            { new: true }
        );

        if (!item) {
            const exists = await InventoryItemModel.findOne({ _id: itemId, branchId });
            if (!exists) {
                throw new AppError('Inventory item not found', 404);
            }
            throw new AppError('Insufficient available inventory to deduct this amount (negative stock not allowed)', 400);
        }

        // Create StockLog entry for MANUAL deduction
        await StockLogModel.create({
            type: 'OUT',
            source: 'MANUAL',
            itemId: item._id,
            quantity: deductedBaseQty,
            createdBy: new Types.ObjectId(userId),
            branchId: new Types.ObjectId(branchId)
        });

        // Trigger cache update asynchronously
        ProductService.recalculateAvailabilityForIngredient(item._id.toString(), branchId).catch(console.error);

        return item;
    }

    static async getLowStockItems(branchId: string) {
        return InventoryItemModel.aggregate([
            { $match: { branchId: new Types.ObjectId(branchId), isActive: true } },
            { $match: { $expr: { $lte: ["$quantity", "$minThreshold"] } } }
        ]);
    }

    static async updateInventoryItem(itemId: string, branchId: string, input: UpdateInventoryInput) {
        const item = await InventoryItemModel.findOne({ _id: itemId, branchId });
        if (!item) throw new AppError('Inventory item not found', 404);

        if (input.name !== undefined) item.name = input.name;
        if (input.sku !== undefined) item.sku = input.sku;

        // Note: We expect the frontend to send the unit alongside quantity/threshold if they are being updated.
        // If not sent, we fallback to the current unit. But current unit is baseUnit (g, ml, piece).
        const unitToUse = input.unit || item.unit;

        if (input.costPerUnit !== undefined) {
            item.costPerUnit = this.normalizeCostPerUnit(input.costPerUnit, unitToUse);
        }
        
        if (input.quantity !== undefined) {
            const { quantity, baseUnit } = this.normalizeQuantity(input.quantity, unitToUse);
            item.unit = baseUnit;
            item.quantity = quantity;
            
            if (item.quantity < item.reservedQuantity) {
                throw new AppError(`Cannot update quantity below currently reserved stock (${item.reservedQuantity})`, 400);
            }
        }
        
        if (input.minThreshold !== undefined) {
            const { quantity: threshold } = this.normalizeQuantity(input.minThreshold, unitToUse);
            item.minThreshold = threshold;
        }

        await item.save();

        ProductService.recalculateAvailabilityForIngredient(item._id.toString(), branchId).catch(console.error);

        return item;
    }

    static async deleteInventoryItem(itemId: string, branchId: string) {
        const item = await InventoryItemModel.findOne({ _id: itemId, branchId });
        if (!item) throw new AppError('Inventory item not found', 404);

        // Check if used in recipes
        const recipesUsingItem = await RecipeModel.findOne({
            branchId: new Types.ObjectId(branchId),
            'ingredients.inventoryItemId': new Types.ObjectId(itemId)
        });

        if (recipesUsingItem) {
            throw new AppError('Cannot delete: item is currently used in recipes', 400);
        }

        item.isActive = false;
        await item.save();

        ProductService.recalculateAvailabilityForIngredient(itemId, branchId).catch(console.error);

        return item;
    }
}

