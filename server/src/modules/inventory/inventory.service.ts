// import mongoose, { Types } from 'mongoose';
// import AppError from '../../utils/AppError';
// import InventoryItemModel from './inventory.model';
// import { ProductService } from '../product/product.service';
// import StockLogModel from '../stock/stockLog.model';
// import RecipeModel from '../recipe/recipe.model';
// import InventoryLogModel from './inventoryLog.model';
// import WasteLogModel from '../../models/WasteLog';

// export interface AddInventoryInput {
//     name: string;
//     sku: string;
//     unit: 'g' | 'kg' | 'ml' | 'l' | 'piece'; // Accepts higher units from admin
//     quantity: number;
//     minThreshold: number;
//     costPerUnit: number;
//     branchId: string;
// }

// export interface UpdateInventoryInput {
//     name?: string;
//     sku?: string;
//     unit?: 'g' | 'kg' | 'ml' | 'l' | 'piece';
//     quantity?: number;
//     minThreshold?: number;
//     costPerUnit?: number;
// }

// export class InventoryService {
    
//     /**
//      * Normalizes units (kg -> g, l -> ml) so DB only stores base units.
//      */
//     static normalizeQuantity(quantity: number, unit: string): { quantity: number, baseUnit: 'g' | 'ml' | 'piece' } {
//         if (unit === 'kg') return { quantity: quantity * 1000, baseUnit: 'g' };
//         if (unit === 'l') return { quantity: quantity * 1000, baseUnit: 'ml' };
//         if (unit === 'g' || unit === 'ml' || unit === 'piece') return { quantity, baseUnit: unit as any };
//         throw new AppError('Invalid unit type', 400);
//     }

//     static normalizeCostPerUnit(costPerUnit: number, unit: string): number {
//         if (unit === 'kg' || unit === 'l') {
//             return costPerUnit / 1000;
//         }
//         return costPerUnit;
//     }

//     static async addInventoryItem(input: AddInventoryInput) {
//         const { quantity, baseUnit } = this.normalizeQuantity(input.quantity, input.unit);
//         const { quantity: normalizedThreshold } = this.normalizeQuantity(input.minThreshold, input.unit);
//         const normalizedCostPerUnit = this.normalizeCostPerUnit(input.costPerUnit, input.unit);

//         const item = await InventoryItemModel.create({
//             name: input.name,
//             sku: input.sku,
//             unit: baseUnit,
//             quantity: quantity,
//             minThreshold: normalizedThreshold,
//             costPerUnit: normalizedCostPerUnit,
//             branchId: input.branchId
//         });

//         // Whenever inventory is created, trigger product availability cache recalculation for recipes that use this ingredient.
//         ProductService.recalculateAvailabilityForIngredient(item._id.toString(), input.branchId).catch(console.error);

//         return item;
//     }

//     static async restockItem(itemId: string, branchId: string, addedQuantity: number, inputUnit: string) {
//         const { quantity: addedBaseQty } = this.normalizeQuantity(addedQuantity, inputUnit);

//         const item = await InventoryItemModel.findOneAndUpdate(
//             { _id: itemId, branchId },
//             { 
//                 $inc: { quantity: addedBaseQty, availableQuantity: addedBaseQty },
//                 $set: { lastRestockedAt: new Date() }
//             },
//             { new: true }
//         );

//         if (!item) throw new AppError('Inventory item not found', 404);

//         // Trigger cache update asynchronously
//         // Fire and forget
//         ProductService.recalculateAvailabilityForIngredient(item._id.toString(), branchId).catch(console.error);

//         return item;
//     }

//     static async deductItem(itemId: string, branchId: string, deductedQuantity: number, inputUnit: string, userId: string) {
//         const { quantity: deductedBaseQty } = this.normalizeQuantity(deductedQuantity, inputUnit);

//         const item = await InventoryItemModel.findOneAndUpdate(
//             { 
//                 _id: itemId, 
//                 branchId, 
//                 availableQuantity: { $gte: deductedBaseQty } 
//             },
//             { 
//                 $inc: { quantity: -deductedBaseQty, availableQuantity: -deductedBaseQty }
//             },
//             { new: true }
//         );

//         if (!item) {
//             const exists = await InventoryItemModel.findOne({ _id: itemId, branchId });
//             if (!exists) {
//                 throw new AppError('Inventory item not found', 404);
//             }
//             throw new AppError('Insufficient available inventory to deduct this amount (negative stock not allowed)', 400);
//         }

//         // Create StockLog entry for MANUAL deduction
//         await StockLogModel.create({
//             type: 'OUT',
//             source: 'MANUAL',
//             itemId: item._id,
//             quantity: deductedBaseQty,
//             createdBy: new Types.ObjectId(userId),
//             branchId: new Types.ObjectId(branchId)
//         });

//         // Trigger cache update asynchronously
//         ProductService.recalculateAvailabilityForIngredient(item._id.toString(), branchId).catch(console.error);

//         return item;
//     }

//     static async getLowStockItems(branchId: string) {
//         return InventoryItemModel.aggregate([
//             { $match: { branchId: new Types.ObjectId(branchId), isActive: true } },
//             { $match: { $expr: { $lte: ["$quantity", "$minThreshold"] } } }
//         ]);
//     }

//     static async updateInventoryItem(itemId: string, branchId: string, input: UpdateInventoryInput) {
//         const item = await InventoryItemModel.findOne({ _id: itemId, branchId });
//         if (!item) throw new AppError('Inventory item not found', 404);

//         if (input.name !== undefined) item.name = input.name;
//         if (input.sku !== undefined) item.sku = input.sku;

//         // Note: We expect the frontend to send the unit alongside quantity/threshold if they are being updated.
//         // If not sent, we fallback to the current unit. But current unit is baseUnit (g, ml, piece).
//         const unitToUse = input.unit || item.unit;

//         if (input.costPerUnit !== undefined) {
//             item.costPerUnit = this.normalizeCostPerUnit(input.costPerUnit, unitToUse);
//         }
        
//         if (input.quantity !== undefined) {
//             const { quantity, baseUnit } = this.normalizeQuantity(input.quantity, unitToUse);
//             item.unit = baseUnit;
//             item.quantity = quantity;
            
//             if (item.quantity < item.reservedQuantity) {
//                 throw new AppError(`Cannot update quantity below currently reserved stock (${item.reservedQuantity})`, 400);
//             }
//         }
        
//         if (input.minThreshold !== undefined) {
//             const { quantity: threshold } = this.normalizeQuantity(input.minThreshold, unitToUse);
//             item.minThreshold = threshold;
//         }

//         await item.save();

//         ProductService.recalculateAvailabilityForIngredient(item._id.toString(), branchId).catch(console.error);

//         return item;
//     }

//     static async deleteInventoryItem(itemId: string, branchId: string) {
//         const item = await InventoryItemModel.findOne({ _id: itemId, branchId });
//         if (!item) throw new AppError('Inventory item not found', 404);

//         // Check if used in recipes
//         const recipesUsingItem = await RecipeModel.findOne({
//             branchId: new Types.ObjectId(branchId),
//             'ingredients.inventoryItemId': new Types.ObjectId(itemId)
//         });

//         if (recipesUsingItem) {
//             throw new AppError('Cannot delete: item is currently used in recipes', 400);
//         }

//         item.isActive = false;
//         await item.save();

//         ProductService.recalculateAvailabilityForIngredient(itemId, branchId).catch(console.error);

//         return item;
//     }

//     static async restockItemBatch(input: {
//         productId: string;
//         quantity: number;
//         costPrice: number;
//         supplier?: string;
//         invoiceId?: string;
//         expiryDate?: Date | string;
//         inputUnit?: string;
//         branchId: string;
//         userId: string;
//     }) {
//         const unitToUse = input.inputUnit || 'piece';
//         const { quantity: addedBaseQty } = this.normalizeQuantity(input.quantity, unitToUse);
//         const normalizedCostPrice = this.normalizeCostPerUnit(input.costPrice, unitToUse);

//         const session = await mongoose.startSession();
//         session.startTransaction();
//         try {
//             const item = await InventoryItemModel.findOne({ _id: input.productId, branchId: input.branchId }).session(session);
//             if (!item) throw new AppError('Inventory item not found', 404);

//             const batchId = new Types.ObjectId();
//             const newBatch = {
//                 _id: batchId,
//                 quantity: addedBaseQty,
//                 remainingQty: addedBaseQty,
//                 costPrice: normalizedCostPrice,
//                 supplier: input.supplier,
//                 invoiceId: input.invoiceId,
//                 expiryDate: input.expiryDate ? new Date(input.expiryDate) : undefined,
//                 status: 'ACTIVE' as const,
//                 isDeleted: false,
//                 createdAt: new Date(),
//             };

//             item.stockBatches.push(newBatch);
//             item.lastRestockedAt = new Date();
//             await item.save({ session });

//             await InventoryLogModel.create([{
//                 type: 'RESTOCK',
//                 inventoryItemId: item._id,
//                 batchId: batchId,
//                 quantity: addedBaseQty,
//                 costPrice: normalizedCostPrice,
//                 performedBy: new Types.ObjectId(input.userId),
//                 branchId: new Types.ObjectId(input.branchId),
//             }], { session });

//             await session.commitTransaction();

//             ProductService.recalculateAvailabilityForIngredient(item._id.toString(), input.branchId).catch(console.error);

//             return item;
//         } catch (error) {
//             await session.abortTransaction();
//             throw error;
//         } finally {
//             session.endSession();
//         }
//     }

//     static async reportWastage(input: {
//         inventoryItemId: string;
//         quantity: number;
//         reason: string;
//         inputUnit?: string;
//         branchId: string;
//         userId: string;
//     }) {
//         const unitToUse = input.inputUnit || 'piece';
//         const { quantity: wasteBaseQty } = this.normalizeQuantity(input.quantity, unitToUse);

//         const session = await mongoose.startSession();
//         session.startTransaction();
//         try {
//             const item = await InventoryItemModel.findOne({ _id: input.inventoryItemId, branchId: input.branchId }).session(session);
//             if (!item) throw new AppError('Inventory item not found', 404);

//             if (item.availableQuantity < wasteBaseQty) {
//                 throw new AppError(`Insufficient stock for wastage. Available: ${item.availableQuantity}, Required: ${wasteBaseQty}`, 400);
//             }

//             let remainingToWaste = wasteBaseQty;
//             const costBreakdown: Array<{ batchId: Types.ObjectId, quantityUsed: number, costPrice: number }> = [];

//             const sortedBatches = item.stockBatches
//                 .filter(b => !b.isDeleted && b.status === 'ACTIVE')
//                 .sort((a, b) => {
//                     const dateA = a.expiryDate ? new Date(a.expiryDate).getTime() : Infinity;
//                     const dateB = b.expiryDate ? new Date(b.expiryDate).getTime() : Infinity;
//                     if (dateA !== dateB) {
//                         return dateA - dateB;
//                     }
//                     return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
//                 });

//             for (const batch of sortedBatches) {
//                 if (remainingToWaste <= 0) break;

// const dbBatch = item.stockBatches.find(b => b._id.equals(batch._id));
// if (!dbBatch) continue;

//                 if (dbBatch.remainingQty >= remainingToWaste) {
//                     dbBatch.remainingQty -= remainingToWaste;
//                     costBreakdown.push({
//                         batchId: dbBatch._id,
//                         quantityUsed: remainingToWaste,
//                         costPrice: dbBatch.costPrice
//                     });
//                     if (dbBatch.remainingQty === 0) {
//                         dbBatch.status = 'DEPLETED';
//                     }
//                     remainingToWaste = 0;
//                 } else {
//                     const consumedQty = dbBatch.remainingQty;
//                     dbBatch.remainingQty = 0;
//                     dbBatch.status = 'DEPLETED';
//                     costBreakdown.push({
//                         batchId: dbBatch._id,
//                         quantityUsed: consumedQty,
//                         costPrice: dbBatch.costPrice
//                     });
//                     remainingToWaste -= consumedQty;
//                 }
//             }

//             if (remainingToWaste > 0) {
//                 throw new AppError('FIFO engine error: stock batches mismatch total available quantity.', 500);
//             }

//             await item.save({ session });

//             const totalCostLoss = costBreakdown.reduce((sum, c) => sum + (c.quantityUsed * c.costPrice), 0);
//             const wasteLog = await WasteLogModel.create([{
//                 inventoryItem: item._id,
//                 quantity: wasteBaseQty,
//                 unit: item.unit,
//                 reason: input.reason,
//                 costLoss: totalCostLoss,
//                 branchId: new Types.ObjectId(input.branchId),
//                 timestamp: new Date()
//             }], { session });

//             const logPromises = costBreakdown.map(c => {
//                 return InventoryLogModel.create([{
//                     type: 'WASTAGE',
//                     inventoryItemId: item._id,
//                     batchId: c.batchId,
//                     quantity: -c.quantityUsed,
//                     costPrice: c.costPrice,
//                     referenceId: wasteLog[0]._id,
//                     performedBy: new Types.ObjectId(input.userId),
//                     branchId: new Types.ObjectId(input.branchId),
//                 }], { session });
//             });
//             await Promise.all(logPromises);

//             await session.commitTransaction();

//             ProductService.recalculateAvailabilityForIngredient(item._id.toString(), input.branchId).catch(console.error);

//             return item;
//         } catch (error) {
//             await session.abortTransaction();
//             throw error;
//         } finally {
//             session.endSession();
//         }
//     }

//     /**
//      * Auto-expiry cleanup system: runs via cron to mark expired batches
//      * as EXPIRED, set remainingQty = 0, and log them as waste.
//      */
//     static async markExpiredBatches() {
//         const now = new Date();
//         const items = await InventoryItemModel.find({
//             'stockBatches': {
//                 $elemMatch: {
//                     status: 'ACTIVE',
//                     isDeleted: { $ne: true },
//                     expiryDate: { $lt: now }
//                 }
//             }
//         });

//         console.log(`[ExpiryCron] Found ${items.length} items with expired batches.`);

//         for (const item of items) {
//             const session = await mongoose.startSession();
//             session.startTransaction();
//             try {
//                 const freshItem = await InventoryItemModel.findById(item._id).session(session);
//                 if (!freshItem) continue;

//                 let totalLoss = 0;
//                 const costBreakdown: any[] = [];

//                 for (const batch of freshItem.stockBatches) {
//                     if (batch.status === 'ACTIVE' && !batch.isDeleted && batch.expiryDate && new Date(batch.expiryDate) < now) {
//                         const expiredQty = batch.remainingQty;
//                         if (expiredQty > 0) {
//                             totalLoss += expiredQty * batch.costPrice;
//                             costBreakdown.push({
//                                 batchId: batch._id,
//                                 quantityUsed: expiredQty,
//                                 costPrice: batch.costPrice
//                             });
//                         }
//                         batch.status = 'EXPIRED';
//                         batch.remainingQty = 0;
//                     }
//                 }

//                 if (costBreakdown.length > 0) {
//                     await freshItem.save({ session });

//                     const systemUserId = new Types.ObjectId(process.env.DEFAULT_RESTAURANT_ID as string || freshItem.branchId.toString());
//                     const wasteLog = await WasteLogModel.create([{
//                         branchId: freshItem.branchId,
//                         inventoryItem: freshItem._id,
//                         quantity: costBreakdown.reduce((sum, b) => sum + b.quantityUsed, 0),
//                         unit: freshItem.unit,
//                         reason: 'EXPIRED',
//                         costLoss: totalLoss,
//                         reportedBy: systemUserId,
//                         notes: 'System automated cleanup of expired batches.',
//                         timestamp: new Date()
//                     }], { session });

//                     const logPromises = costBreakdown.map(c => {
//                         return InventoryLogModel.create([{
//                             type: 'WASTAGE',
//                             inventoryItemId: freshItem._id,
//                             batchId: c.batchId,
//                             quantity: -c.quantityUsed,
//                             costPrice: c.costPrice,
//                             referenceId: wasteLog[0]._id,
//                             performedBy: systemUserId,
//                             branchId: freshItem.branchId,
//                         }], { session });
//                     });
//                     await Promise.all(logPromises);

//                     console.log(`[ExpiryCron] Expired batches processed for item ${freshItem.name}. Total Loss: ₨${totalLoss}`);
//                 }

//                 await session.commitTransaction();
//                 ProductService.recalculateAvailabilityForIngredient(freshItem._id.toString(), freshItem.branchId.toString()).catch(console.error);
//             } catch (err) {
//                 await session.abortTransaction();
//                 console.error(`[ExpiryCron] Error processing item ${item._id}:`, err);
//             } finally {
//                 session.endSession();
//             }
//         }
//     }

//     /**
//      * Manually mark a specific stock batch as expired.
//      */
//     static async manuallyExpireBatch(itemId: string, batchId: string, branchId: string, userId: string) {
//         const session = await mongoose.startSession();
//         session.startTransaction();
//         try {
//             const item = await InventoryItemModel.findOne({ _id: itemId, branchId }).session(session);
//             if (!item) throw new AppError('Inventory item not found', 404);

//             const batch = item.stockBatches.find(b => b._id.toString() === batchId);
//             if (!batch) throw new AppError('Stock batch not found', 404);

//             if (batch.status === 'EXPIRED') {
//                 throw new AppError('Batch is already expired', 400);
//             }

//             const expiredQty = batch.remainingQty;
//             const costLoss = expiredQty * batch.costPrice;

//             batch.status = 'EXPIRED';
//             batch.remainingQty = 0;

//             await item.save({ session });

//             if (expiredQty > 0) {
//                 const wasteLog = await WasteLogModel.create([{
//                     branchId: item.branchId,
//                     inventoryItem: item._id,
//                     batchId: batch._id,
//                     quantity: expiredQty,
//                     unit: item.unit,
//                     reason: 'EXPIRED',
//                     costLoss,
//                     reportedBy: new Types.ObjectId(userId),
//                     notes: 'Manually expired by admin/manager.',
//                     timestamp: new Date()
//                 }], { session });

//                 await InventoryLogModel.create([{
//                     type: 'WASTAGE',
//                     inventoryItemId: item._id,
//                     batchId: batch._id,
//                     quantity: -expiredQty,
//                     costPrice: batch.costPrice,
//                     referenceId: wasteLog[0]._id,
//                     performedBy: new Types.ObjectId(userId),
//                     branchId: item.branchId,
//                 }], { session });
//             }

//             await session.commitTransaction();
//             ProductService.recalculateAvailabilityForIngredient(item._id.toString(), branchId).catch(console.error);
//             return item;
//         } catch (error) {
//             await session.abortTransaction();
//             throw error;
//         } finally {
//             session.endSession();
//         }
//     }

//     /**
//      * Soft delete a specific batch from an item's batch array.
//      */
//     static async softDeleteBatch(itemId: string, batchId: string, branchId: string) {
//         const item = await InventoryItemModel.findOne({ _id: itemId, branchId });
//         if (!item) throw new AppError('Inventory item not found', 404);

//         const batch = item.stockBatches.find(b => b._id.toString() === batchId);
//         if (!batch) throw new AppError('Stock batch not found', 404);

//         batch.isDeleted = true;
//         await item.save();

//         ProductService.recalculateAvailabilityForIngredient(item._id.toString(), branchId).catch(console.error);
//         return item;
//     }

//     /**
//      * Fetch list of items containing batches expiring in the next X days.
//      */
//     static async getExpiringItems(branchId: string, daysLimit = 7) {
//         const now = new Date();
//         const limitDate = new Date();
//         limitDate.setDate(limitDate.getDate() + Number(daysLimit));

//         return InventoryItemModel.find({
//             branchId: new Types.ObjectId(branchId),
//             isActive: true,
//             'stockBatches': {
//                 $elemMatch: {
//                     status: 'ACTIVE',
//                     isDeleted: { $ne: true },
//                     expiryDate: { $gte: now, $lte: limitDate }
//                 }
//             }
//         });
//     }
// }

// note:test code 

import mongoose, { ClientSession, Types } from 'mongoose';
import AppError from '../../utils/AppError';
import InventoryItemModel, { IStockBatch } from './inventory.model';
import { ProductService } from '../product/product.service';
import StockLogModel from '../stock/stockLog.model';
import RecipeModel from '../recipe/recipe.model';
import InventoryLogModel from './inventoryLog.model';
import WasteLogModel from '../../models/WasteLog';

export interface AddInventoryInput {
  name: string;
  sku: string;
  unit: 'g' | 'kg' | 'ml' | 'l' | 'piece';
  quantity: number;
  minThreshold: number;
  costPerUnit: number;
  restaurantId: string;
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

type BatchSortTarget = IStockBatch & { createdAt: Date };

export class InventoryService {
  
  static normalizeQuantity(quantity: number, unit: string): { quantity: number; baseUnit: 'g' | 'ml' | 'piece' } {
    if (unit === 'kg') return { quantity: quantity * 1000, baseUnit: 'g' };
    if (unit === 'l') return { quantity: quantity * 1000, baseUnit: 'ml' };
    if (unit === 'g' || unit === 'ml' || unit === 'piece') return { quantity, baseUnit: unit as 'g' | 'ml' | 'piece' };
    throw new AppError('Invalid unit type', 400);
  }

  static normalizeCostPerUnit(costPerUnit: number, unit: string): number {
    if (unit === 'kg' || unit === 'l') {
      return costPerUnit / 1000;
    }
    return costPerUnit;
  }

  private static toObjectId(value: string | Types.ObjectId) {
    return new Types.ObjectId(value.toString());
  }

  private static async findItemAndBatchByBatchId(branchId: string, batchId: string, session?: ClientSession) {
    const query: any = {
      branchId: this.toObjectId(branchId),
      'stockBatches._id': this.toObjectId(batchId),
    };

    const itemQuery = InventoryItemModel.findOne(query);
    if (session) itemQuery.session(session);

    const item = await itemQuery;
    if (!item) throw new AppError('Stock batch not found', 404);

    const batch = item.stockBatches.find((b) => b._id.toString() === batchId);
    if (!batch) throw new AppError('Stock batch not found', 404);

    return { item, batch };
  }

  static async addInventoryItem(input: AddInventoryInput) {
    const { quantity, baseUnit } = this.normalizeQuantity(input.quantity, input.unit);
    const { quantity: normalizedThreshold } = this.normalizeQuantity(input.minThreshold, input.unit);
    const normalizedCostPerUnit = this.normalizeCostPerUnit(input.costPerUnit, input.unit);

    const item = await InventoryItemModel.create({
      name: input.name,
      sku: input.sku,
      unit: baseUnit,
      quantity,
      minThreshold: normalizedThreshold,
      costPerUnit: normalizedCostPerUnit,
      restaurantId: this.toObjectId(input.restaurantId),
      branchId: this.toObjectId(input.branchId),
    });

    ProductService.recalculateAvailabilityForIngredient(item._id.toString(), input.branchId).catch(console.error);
    return item;
  }

  static async restockItem(itemId: string, branchId: string, addedQuantity: number, inputUnit: string) {
    const { quantity: addedBaseQty } = this.normalizeQuantity(addedQuantity, inputUnit);

    const item = await InventoryItemModel.findOneAndUpdate(
      { _id: itemId, branchId },
      {
        $inc: { quantity: addedBaseQty, availableQuantity: addedBaseQty },
        $set: { lastRestockedAt: new Date() },
      },
      { new: true },
    );

    if (!item) throw new AppError('Inventory item not found', 404);

    ProductService.recalculateAvailabilityForIngredient(item._id.toString(), branchId).catch(console.error);
    return item;
  }

  static async deductItem(itemId: string, branchId: string, deductedQuantity: number, inputUnit: string, userId: string) {
    const { quantity: deductedBaseQty } = this.normalizeQuantity(deductedQuantity, inputUnit);

    const item = await InventoryItemModel.findOneAndUpdate(
      {
        _id: itemId,
        branchId,
        availableQuantity: { $gte: deductedBaseQty },
      },
      {
        $inc: { quantity: -deductedBaseQty, availableQuantity: -deductedBaseQty },
      },
      { new: true },
    );

    if (!item) {
      const exists = await InventoryItemModel.findOne({ _id: itemId, branchId });
      if (!exists) throw new AppError('Inventory item not found', 404);
      throw new AppError('Insufficient available inventory to deduct this amount (negative stock not allowed)', 400);
    }

    await StockLogModel.create({
      type: 'OUT',
      source: 'MANUAL',
      itemId: item._id,
      quantity: deductedBaseQty,
      createdBy: new Types.ObjectId(userId),
      branchId: new Types.ObjectId(branchId),
    });

    ProductService.recalculateAvailabilityForIngredient(item._id.toString(), branchId).catch(console.error);
    return item;
  }

  static async getLowStockItems(branchId: string) {
    return InventoryItemModel.aggregate([
      { $match: { branchId: new Types.ObjectId(branchId), isActive: true } },
      { $match: { $expr: { $lte: ['$quantity', '$minThreshold'] } } },
    ]);
  }

  static async updateInventoryItem(itemId: string, branchId: string, input: UpdateInventoryInput) {
    const item = await InventoryItemModel.findOne({ _id: itemId, branchId });
    if (!item) throw new AppError('Inventory item not found', 404);

    if (input.name !== undefined) item.name = input.name;
    if (input.sku !== undefined) item.sku = input.sku;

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

    const recipesUsingItem = await RecipeModel.findOne({
      branchId: new Types.ObjectId(branchId),
      'ingredients.inventoryItemId': new Types.ObjectId(itemId),
    });

    if (recipesUsingItem) {
      throw new AppError('Cannot delete: item is currently used in recipes', 400);
    }

    item.isActive = false;
    await item.save();
    ProductService.recalculateAvailabilityForIngredient(itemId, branchId).catch(console.error);
    return item;
  }

  static async restockItemBatch(input: {
    productId: string;
    quantity: number;
    costPrice: number;
    supplier?: string;
    invoiceId?: string;
    expiryDate?: Date | string;
    inputUnit?: string;
    branchId: string;
    userId: string;
  }) {
    const unitToUse = input.inputUnit || 'piece';
    const { quantity: addedBaseQty } = this.normalizeQuantity(input.quantity, unitToUse);
    const normalizedCostPrice = this.normalizeCostPerUnit(input.costPrice, unitToUse);
    const expiryDate = input.expiryDate ? new Date(input.expiryDate) : undefined;

    if (expiryDate && Number.isNaN(expiryDate.getTime())) {
      throw new AppError('Invalid expiry date', 400);
    }

    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const item = await InventoryItemModel.findOne({ _id: input.productId, branchId: input.branchId }).session(session);
      if (!item) throw new AppError('Inventory item not found', 404);

      const batchId = new Types.ObjectId();
      const newBatch = {
        _id: batchId,
        quantity: addedBaseQty,
        remainingQty: addedBaseQty,
        costPrice: normalizedCostPrice,
        supplier: input.supplier,
        invoiceId: input.invoiceId,
        expiryDate,
        status: 'ACTIVE' as const,
        isDeleted: false,
        createdAt: new Date(),
      };

      item.stockBatches.push(newBatch as any);
      item.lastRestockedAt = new Date();
      await item.save({ session });

      await InventoryLogModel.create([{
        type: 'RESTOCK',
        inventoryItemId: item._id,
        batchId,
        quantity: addedBaseQty,
        costPrice: normalizedCostPrice,
        performedBy: new Types.ObjectId(input.userId),
        branchId: new Types.ObjectId(input.branchId),
      }], { session });

      await session.commitTransaction();
      ProductService.recalculateAvailabilityForIngredient(item._id.toString(), input.branchId).catch(console.error);
      return item;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  static async reportWastage(input: {
    inventoryItemId: string;
    quantity: number;
    reason: string;
    inputUnit?: string;
    branchId: string;
    userId: string;
  }) {
    const unitToUse = input.inputUnit || 'piece';
    const { quantity: wasteBaseQty } = this.normalizeQuantity(input.quantity, unitToUse);

    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const item = await InventoryItemModel.findOne({ _id: input.inventoryItemId, branchId: input.branchId }).session(session);
      if (!item) throw new AppError('Inventory item not found', 404);

      if (item.availableQuantity < wasteBaseQty) {
        throw new AppError(`Insufficient stock for wastage. Available: ${item.availableQuantity}, Required: ${wasteBaseQty}`, 400);
      }

      let remainingToWaste = wasteBaseQty;
      const costBreakdown: Array<{ batchId: Types.ObjectId; quantityUsed: number; costPrice: number }> = [];

      const sortedBatches = (item.stockBatches as unknown as BatchSortTarget[])
        .filter((b) => !b.isDeleted && b.status === 'ACTIVE')
        .sort((a, b) => {
          const dateA = a.expiryDate ? new Date(a.expiryDate).getTime() : Infinity;
          const dateB = b.expiryDate ? new Date(b.expiryDate).getTime() : Infinity;
          if (dateA !== dateB) return dateA - dateB;
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        });

      for (const batch of sortedBatches) {
        if (remainingToWaste <= 0) break;

        const dbBatch = item.stockBatches.find((b) => b._id.equals(batch._id));
        if (!dbBatch) continue;

        if (dbBatch.remainingQty >= remainingToWaste) {
          dbBatch.remainingQty -= remainingToWaste;
          costBreakdown.push({
            batchId: dbBatch._id,
            quantityUsed: remainingToWaste,
            costPrice: dbBatch.costPrice,
          });
          if (dbBatch.remainingQty === 0) dbBatch.status = 'DEPLETED';
          remainingToWaste = 0;
        } else {
          const consumedQty = dbBatch.remainingQty;
          dbBatch.remainingQty = 0;
          dbBatch.status = 'DEPLETED';
          costBreakdown.push({
            batchId: dbBatch._id,
            quantityUsed: consumedQty,
            costPrice: dbBatch.costPrice,
          });
          remainingToWaste -= consumedQty;
        }
      }

      if (remainingToWaste > 0) {
        throw new AppError('Stock batches mismatch total available quantity.', 500);
      }

      await item.save({ session });

      const totalCostLoss = costBreakdown.reduce((sum, c) => sum + c.quantityUsed * c.costPrice, 0);
      const wasteLog = await WasteLogModel.create([{
        inventoryItem: item._id,
        batchId: costBreakdown[0]?.batchId,
        quantity: wasteBaseQty,
        unit: item.unit,
        reason: input.reason,
        costLoss: totalCostLoss,
        branchId: new Types.ObjectId(input.branchId),
        reportedBy: new Types.ObjectId(input.userId),
        notes: 'Manual wastage reported from admin panel.',
        timestamp: new Date(),
      }], { session });

      await Promise.all(
        costBreakdown.map((c) =>
          InventoryLogModel.create([{
            type: 'WASTAGE',
            inventoryItemId: item._id,
            batchId: c.batchId,
            quantity: -c.quantityUsed,
            costPrice: c.costPrice,
            referenceId: wasteLog[0]._id,
            performedBy: new Types.ObjectId(input.userId),
            branchId: new Types.ObjectId(input.branchId),
          }], { session }),
        ),
      );

      await session.commitTransaction();
      ProductService.recalculateAvailabilityForIngredient(item._id.toString(), input.branchId).catch(console.error);
      return item;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  static async markExpiredBatches() {
    const now = new Date();

    const items = await InventoryItemModel.find({
      stockBatches: {
        $elemMatch: {
          status: 'ACTIVE',
          isDeleted: { $ne: true },
          expiryDate: { $lt: now },
        },
      },
    });

    if (!items.length) {
      return { expiredItems: 0, expiredBatches: 0 };
    }

    let expiredItems = 0;
    let expiredBatches = 0;

    for (const item of items) {
      const session = await mongoose.startSession();
      session.startTransaction();
      try {
        const freshItem = await InventoryItemModel.findById(item._id).session(session);
        if (!freshItem) continue;

        const batchBreakdown: Array<{ batchId: Types.ObjectId; quantityUsed: number; costPrice: number }> = [];

        for (const batch of freshItem.stockBatches as any[]) {
          if (batch.status === 'ACTIVE' && !batch.isDeleted && batch.expiryDate && new Date(batch.expiryDate) < now) {
            const expiredQty = batch.remainingQty || 0;
            if (expiredQty > 0) {
              batchBreakdown.push({
                batchId: batch._id,
                quantityUsed: expiredQty,
                costPrice: batch.costPrice,
              });
            }
            batch.status = 'EXPIRED';
            batch.remainingQty = 0;
            expiredBatches += 1;
          }
        }

        if (!batchBreakdown.length) {
          await session.abortTransaction();
          continue;
        }

        expiredItems += 1;
        await freshItem.save({ session });

        const systemUserId = process.env.SYSTEM_USER_ID && Types.ObjectId.isValid(process.env.SYSTEM_USER_ID)
          ? new Types.ObjectId(process.env.SYSTEM_USER_ID)
          : new Types.ObjectId();

        const wasteLog = await WasteLogModel.create([{
          branchId: freshItem.branchId,
          inventoryItem: freshItem._id,
          batchId: batchBreakdown[0].batchId,
          quantity: batchBreakdown.reduce((sum, b) => sum + b.quantityUsed, 0),
          unit: freshItem.unit,
          reason: 'EXPIRED',
          costLoss: batchBreakdown.reduce((sum, b) => sum + b.quantityUsed * b.costPrice, 0),
          reportedBy: systemUserId,
          notes: 'System automated cleanup of expired batches.',
          timestamp: new Date(),
        }], { session });

        await Promise.all(
          batchBreakdown.map((c) =>
            InventoryLogModel.create([{
              type: 'WASTAGE',
              inventoryItemId: freshItem._id,
              batchId: c.batchId,
              quantity: -c.quantityUsed,
              costPrice: c.costPrice,
              referenceId: wasteLog[0]._id,
              performedBy: systemUserId,
              branchId: freshItem.branchId,
            }], { session }),
          ),
        );

        await session.commitTransaction();
        ProductService.recalculateAvailabilityForIngredient(freshItem._id.toString(), freshItem.branchId.toString()).catch(console.error);
      } catch (err) {
        await session.abortTransaction();
        console.error(`[ExpiryCron] Error processing item ${item._id}:`, err);
      } finally {
        session.endSession();
      }
    }

    return { expiredItems, expiredBatches };
  }

  static async manuallyExpireBatch(batchId: string, branchId: string, userId: string) {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const { item, batch } = await this.findItemAndBatchByBatchId(branchId, batchId, session);

      if (batch.isDeleted) {
        throw new AppError('Batch has been deleted', 400);
      }
      if (batch.status === 'EXPIRED') {
        throw new AppError('Batch is already expired', 400);
      }

      const expiredQty = batch.remainingQty || 0;
      const costLoss = expiredQty * batch.costPrice;

      batch.status = 'EXPIRED';
      batch.remainingQty = 0;

      await item.save({ session });

      if (expiredQty > 0) {
        const wasteLog = await WasteLogModel.create([{
          branchId: item.branchId,
          inventoryItem: item._id,
          batchId: batch._id,
          quantity: expiredQty,
          unit: item.unit,
          reason: 'EXPIRED',
          costLoss,
          reportedBy: new Types.ObjectId(userId),
          notes: 'Manually expired by admin/manager.',
          timestamp: new Date(),
        }], { session });

        await InventoryLogModel.create([{
          type: 'WASTAGE',
          inventoryItemId: item._id,
          batchId: batch._id,
          quantity: -expiredQty,
          costPrice: batch.costPrice,
          referenceId: wasteLog[0]._id,
          performedBy: new Types.ObjectId(userId),
          branchId: item.branchId,
        }], { session });
      }

      await session.commitTransaction();
      ProductService.recalculateAvailabilityForIngredient(item._id.toString(), branchId).catch(console.error);
      return item;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  static async softDeleteBatch(batchId: string, branchId: string) {
    const { item, batch } = await this.findItemAndBatchByBatchId(branchId, batchId);

    if (batch.remainingQty > 0) {
      throw new AppError('Cannot delete batch with remaining stock. Expire it first.', 400);
    }

    batch.isDeleted = true;
    await item.save();
    ProductService.recalculateAvailabilityForIngredient(item._id.toString(), branchId).catch(console.error);
    return item;
  }

  static async getExpiringItems(branchId: string, daysLimit = 7) {
    const now = new Date();
    const limitDate = new Date();
    limitDate.setDate(limitDate.getDate() + Number(daysLimit));

    const items = await InventoryItemModel.find({
      branchId: new Types.ObjectId(branchId),
      isActive: true,
      stockBatches: {
        $elemMatch: {
          status: 'ACTIVE',
          isDeleted: { $ne: true },
          expiryDate: { $gte: now, $lte: limitDate },
        },
      },
    }).sort({ name: 1 });

    return items.map((item) => {
      const expiringBatches = item.stockBatches
        .filter((batch: any) => batch.status === 'ACTIVE' && !batch.isDeleted && batch.expiryDate && batch.expiryDate >= now && batch.expiryDate <= limitDate)
        .sort((a: any, b: any) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());

      return {
        ...item.toObject(),
        expiringBatches,
      };
    });
  }

  
}
