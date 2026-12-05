import mongoose, { ClientSession, Types } from 'mongoose';
import AppError from '../../utils/AppError';
import InventoryItemModel, { IStockBatch } from './inventory.model';
import { ProductService } from '../product/product.service';
import StockLogModel from '../stock/stockLog.model';
import RecipeModel from '../recipe/recipe.model';
import InventoryLogModel from './inventoryLog.model';
import WasteLogModel from '../../models/WasteLog';
import { runTransactionWithRetry } from '../../utils/transaction';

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

export interface WastageAllocation {
  batchId: Types.ObjectId;
  quantityUsed: number;
  costPrice: number;
}

export class WastageSnapshotConflict extends AppError {
  constructor(message = 'Inventory changed during wastage; allocation will be recalculated.') {
    super(message, 409);
  }
}

export function allocateWastage(
  stockBatches: IStockBatch[],
  availableQuantity: number,
  requestedQuantity: number,
): WastageAllocation[] {
  if (availableQuantity < requestedQuantity) {
    throw new AppError(
      `Insufficient stock for wastage. Available: ${availableQuantity}, Required: ${requestedQuantity}`,
      400,
    );
  }

  let remainingToWaste = requestedQuantity;
  const allocations: WastageAllocation[] = [];
  const sortedBatches = stockBatches
    .filter((batch) => !batch.isDeleted && batch.status === 'ACTIVE')
    .sort((a, b) => {
      const dateA = a.expiryDate ? new Date(a.expiryDate).getTime() : Infinity;
      const dateB = b.expiryDate ? new Date(b.expiryDate).getTime() : Infinity;
      if (dateA !== dateB) return dateA - dateB;
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

  for (const batch of sortedBatches) {
    if (remainingToWaste <= 0) break;
    const consumedQty = Math.min(batch.remainingQty, remainingToWaste);
    if (consumedQty <= 0) continue;
    allocations.push({
      batchId: batch._id,
      quantityUsed: consumedQty,
      costPrice: batch.costPrice,
    });
    remainingToWaste -= consumedQty;
  }

  if (remainingToWaste > 0) {
    throw new AppError('Stock batches mismatch total available quantity.', 500);
  }

  return allocations;
}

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

  private static async findItemAndBatchByBatchId(
    branchId: string,
    batchId: string,
    restaurantId: string,
    session?: ClientSession,
  ) {
    const query: any = {
      restaurantId: this.toObjectId(restaurantId),
      branchId: this.toObjectId(branchId),
      'stockBatches._id': this.toObjectId(batchId),
    };
    if (restaurantId) {
      query.restaurantId = this.toObjectId(restaurantId);
    }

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

  static async restockItem(
    itemId: string,
    restaurantId: string,
    branchId: string,
    addedQuantity: number,
    inputUnit: string,
  ) {
    const { quantity: addedBaseQty } = this.normalizeQuantity(addedQuantity, inputUnit);

    const item = await InventoryItemModel.findOneAndUpdate(
      { _id: itemId, restaurantId: this.toObjectId(restaurantId), branchId: this.toObjectId(branchId) },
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

  static async deductItem(
    itemId: string,
    restaurantId: string,
    branchId: string,
    deductedQuantity: number,
    inputUnit: string,
    userId: string,
  ) {
    const { quantity: deductedBaseQty } = this.normalizeQuantity(deductedQuantity, inputUnit);
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const item = await InventoryItemModel.findOneAndUpdate(
        {
          _id: itemId,
          restaurantId: this.toObjectId(restaurantId),
          branchId: this.toObjectId(branchId),
          availableQuantity: { $gte: deductedBaseQty },
        },
        {
          $inc: { quantity: -deductedBaseQty, availableQuantity: -deductedBaseQty },
        },
        { new: true, session },
      );

      if (!item) {
        const exists = await InventoryItemModel.findOne({
          _id: itemId,
          restaurantId: this.toObjectId(restaurantId),
          branchId: this.toObjectId(branchId),
        }).session(session);
        if (!exists) throw new AppError('Inventory item not found', 404);
        throw new AppError('Insufficient available inventory to deduct this amount (negative stock not allowed)', 400);
      }

      await StockLogModel.create([{
        type: 'OUT',
        source: 'MANUAL',
        itemId: item._id,
        quantity: deductedBaseQty,
        createdBy: new Types.ObjectId(userId),
        branchId: new Types.ObjectId(branchId),
      }], { session });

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

  static async getLowStockItems(branchId: string) {
    return InventoryItemModel.aggregate([
      { $match: { branchId: new Types.ObjectId(branchId), isActive: true } },
      { $match: { $expr: { $lte: ['$quantity', '$minThreshold'] } } },
    ]);
  }

  static async updateInventoryItem(
    itemId: string,
    restaurantId: string,
    branchId: string,
    input: UpdateInventoryInput,
  ) {
    const scopeFilter = {
      _id: itemId,
      restaurantId: this.toObjectId(restaurantId),
      branchId: this.toObjectId(branchId),
    };
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const item = await InventoryItemModel.findOne(scopeFilter).session(session);
      if (!item) throw new AppError('Inventory item not found', 404);

      const $set: Record<string, unknown> = {};
      if (input.name !== undefined) $set.name = input.name;
      if (input.sku !== undefined) $set.sku = input.sku;

      const unitToUse = input.unit || item.unit;
      if (input.costPerUnit !== undefined) {
        $set.costPerUnit = this.normalizeCostPerUnit(input.costPerUnit, unitToUse);
      }
      if (input.quantity !== undefined) {
        const { quantity, baseUnit } = this.normalizeQuantity(input.quantity, unitToUse);
        if (quantity < item.reservedQuantity) {
          throw new AppError(`Cannot update quantity below currently reserved stock (${item.reservedQuantity})`, 400);
        }
        $set.unit = baseUnit;
        $set.quantity = quantity;
        $set.availableQuantity = quantity - item.reservedQuantity;
      }
      if (input.minThreshold !== undefined) {
        const { quantity: threshold } = this.normalizeQuantity(input.minThreshold, unitToUse);
        $set.minThreshold = threshold;
      }

      const updated = await InventoryItemModel.findOneAndUpdate(
        {
          ...scopeFilter,
          quantity: item.quantity,
          availableQuantity: item.availableQuantity,
          reservedQuantity: item.reservedQuantity,
        },
        { $set },
        { new: true, runValidators: true, session },
      );
      if (!updated) throw new AppError('Inventory item changed during update; operation skipped.', 409);

      await session.commitTransaction();
      ProductService.recalculateAvailabilityForIngredient(updated._id.toString(), branchId).catch(console.error);
      return updated;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  static async deleteInventoryItem(
    itemId: string,
    restaurantId: string,
    branchId: string,
  ) {
    const item = await InventoryItemModel.findOne({
      _id: itemId,
      restaurantId: this.toObjectId(restaurantId),
      branchId: this.toObjectId(branchId),
    });
    if (!item) throw new AppError('Inventory item not found', 404);

    const recipesUsingItem = await RecipeModel.findOne({
      restaurantId: new Types.ObjectId(restaurantId),
      branchId: new Types.ObjectId(branchId),
      'ingredients.inventoryItemId': new Types.ObjectId(itemId),
    });

    if (recipesUsingItem) {
      throw new AppError('Cannot delete: item is currently used in recipes', 400);
    }

    await InventoryItemModel.findOneAndUpdate(
      {
        _id: itemId,
        restaurantId: this.toObjectId(restaurantId),
        branchId: this.toObjectId(branchId),
        isActive: true,
      },
      { $set: { isActive: false } },
      { new: true, runValidators: true },
    );
    ProductService.recalculateAvailabilityForIngredient(itemId, branchId).catch(console.error);
    return item;
  }

  static async restockItemBatch(input: {
    productId: string;
    restaurantId: string;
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
      const item = await InventoryItemModel.findOneAndUpdate(
        {
          _id: input.productId,
          restaurantId: this.toObjectId(input.restaurantId),
          branchId: this.toObjectId(input.branchId),
        },
        {
          $push: { stockBatches: newBatch },
          $inc: { quantity: addedBaseQty, availableQuantity: addedBaseQty },
          $set: { lastRestockedAt: new Date() },
        },
        { new: true, runValidators: true, session },
      );
      if (!item) throw new AppError('Inventory item not found', 404);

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
    restaurantId: string;
    quantity: number;
    reason: string;
    inputUnit?: string;
    branchId: string;
    userId: string;
  }) {
    const unitToUse = input.inputUnit || 'piece';
    const { quantity: wasteBaseQty } = this.normalizeQuantity(input.quantity, unitToUse);
    if (wasteBaseQty <= 0) {
      throw new AppError('Wastage quantity must be greater than zero', 400);
    }

    const committedItem = await runTransactionWithRetry(async (session) => {
      const item = await InventoryItemModel.findOne({
        _id: input.inventoryItemId,
        restaurantId: this.toObjectId(input.restaurantId),
        branchId: this.toObjectId(input.branchId),
      }).session(session);
      if (!item) throw new AppError('Inventory item not found', 404);

      const costBreakdown = allocateWastage(
        item.stockBatches as unknown as IStockBatch[],
        item.availableQuantity,
        wasteBaseQty,
      );

      const snapshotFilter: Record<string, unknown> = {
        _id: item._id,
        restaurantId: this.toObjectId(input.restaurantId),
        branchId: this.toObjectId(input.branchId),
        quantity: item.quantity,
        reservedQuantity: item.reservedQuantity,
        availableQuantity: item.availableQuantity,
        stockBatches: item.stockBatches,
        $expr: { $gte: ['$availableQuantity', wasteBaseQty] },
      };

      const $set: Record<string, unknown> = {};
      for (const allocation of costBreakdown) {
        const batchIndex = item.stockBatches.findIndex(
          (batch) => batch._id.equals(allocation.batchId),
        );
        if (batchIndex < 0) throw new WastageSnapshotConflict('Allocated stock batch disappeared during wastage.');
        const batch = item.stockBatches[batchIndex];
        const remainingQty = batch.remainingQty - allocation.quantityUsed;
        if (remainingQty < 0) throw new WastageSnapshotConflict('Allocated stock quantity changed during wastage.');
        $set[`stockBatches.${batchIndex}.remainingQty`] = remainingQty;
        if (remainingQty === 0) {
          $set[`stockBatches.${batchIndex}.status`] = 'DEPLETED';
        }
      }

      const updatedItem = await InventoryItemModel.findOneAndUpdate(
        snapshotFilter,
        {
          $inc: {
            quantity: -wasteBaseQty,
            availableQuantity: -wasteBaseQty,
          },
          $set,
        },
        { new: true, session },
      );
      if (!updatedItem) throw new WastageSnapshotConflict();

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
      return updatedItem;
    }, 10, 20, (error) => error instanceof WastageSnapshotConflict);

    ProductService.recalculateAvailabilityForIngredient(committedItem._id.toString(), input.branchId).catch(console.error);
    return committedItem;
  }

  static async markExpiredBatches() {
    const now = new Date();
    const eligible = { status: 'ACTIVE', isDeleted: { $ne: true }, expiryDate: { $lt: now } };
    const candidates = InventoryItemModel.find({ stockBatches: { $elemMatch: eligible } })
      .select('_id branchId restaurantId').lean().cursor();
    let expiredItems = 0;
    let expiredBatches = 0;
    for await (const candidate of candidates) {
      const scope = { _id: candidate._id, branchId: candidate.branchId, restaurantId: candidate.restaurantId };
      const count = await runTransactionWithRetry(async session => {
        const item = await InventoryItemModel.findOne(scope).session(session);
        if (!item) return 0;
        let changed = 0;
        const systemId = process.env.SYSTEM_USER_ID;
        const actor = systemId && Types.ObjectId.isValid(systemId) ? new Types.ObjectId(systemId) : new Types.ObjectId();
        for (const batch of item.stockBatches) {
          if (batch.status !== 'ACTIVE' || batch.isDeleted || !batch.expiryDate || batch.expiryDate >= now) continue;
          const updated = await this.expireStock(scope, batch, actor, session, now);
          if (updated) changed++;
        }
        return changed;
      });
      if (count) {
        expiredItems++;
        expiredBatches += count;
        await ProductService.recalculateAvailabilityForIngredient(String(candidate._id), String(candidate.branchId));
      }
    }
    return { expiredItems, expiredBatches };
  }

  private static async expireStock(scope: { _id: Types.ObjectId; restaurantId: Types.ObjectId; branchId: Types.ObjectId },
    batch: IStockBatch, actor: Types.ObjectId, session: ClientSession, cutoff?: Date) {
    const quantity = batch.remainingQty;
    const updated = await InventoryItemModel.findOneAndUpdate({
      ...scope, quantity: { $gte: quantity }, availableQuantity: { $gte: quantity },
      stockBatches: { $elemMatch: { _id: batch._id, status: 'ACTIVE', remainingQty: quantity,
        costPrice: batch.costPrice, isDeleted: { $ne: true }, ...(cutoff && { expiryDate: { $lt: cutoff } }) } },
    }, {
      $set: { 'stockBatches.$.status': 'EXPIRED', 'stockBatches.$.remainingQty': 0 },
      $inc: { quantity: -quantity, availableQuantity: -quantity },
    }, { new: true, session });
    if (updated && quantity > 0) {
      const [waste] = await WasteLogModel.create([{ branchId: scope.branchId, inventoryItem: scope._id, batchId: batch._id,
        quantity, unit: updated.unit, reason: 'EXPIRED', costLoss: quantity * batch.costPrice, reportedBy: actor,
        notes: cutoff ? 'System automated cleanup of expired batches.' : 'Manually expired by admin/manager.',
        timestamp: new Date() }], { session });
      await InventoryLogModel.create([{ type: 'WASTAGE', inventoryItemId: scope._id, branchId: scope.branchId,
        batchId: batch._id, quantity: -quantity, costPrice: batch.costPrice, referenceId: waste._id,
        performedBy: actor }], { session });
    }
    return updated;
  }

  static async manuallyExpireBatch(
    batchId: string,
    branchId: string,
    userId: string,
    restaurantId: string,
  ) {
    const scope = { restaurantId: this.toObjectId(restaurantId), branchId: this.toObjectId(branchId) };
    const updated = await runTransactionWithRetry(async session => {
      const item = await InventoryItemModel.findOne({ ...scope, stockBatches: { $elemMatch: {
        _id: this.toObjectId(batchId), status: 'ACTIVE', isDeleted: { $ne: true },
      } } }).session(session);
      const batch = item?.stockBatches.find(value => String(value._id) === batchId);
      if (!item || !batch) throw new AppError('Active stock batch not found', 404);
      const result = await this.expireStock({ ...scope, _id: item._id }, batch, this.toObjectId(userId), session);
      if (!result) throw new AppError('Insufficient unreserved stock or batch changed during expiry.', 409);
      return result;
    });
    ProductService.recalculateAvailabilityForIngredient(String(updated._id), branchId).catch(console.error);
    return updated;
  }

  static async softDeleteBatch(
    batchId: string,
    branchId: string,
    restaurantId: string,
  ) {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const item = await InventoryItemModel.findOneAndUpdate(
      {
        restaurantId: this.toObjectId(restaurantId),
        branchId: this.toObjectId(branchId),
        stockBatches: { $elemMatch: {
          _id: this.toObjectId(batchId), remainingQty: 0, isDeleted: { $ne: true },
        } },
      },
      { $set: { 'stockBatches.$.isDeleted': true } },
      { new: true, session },
      );
      if (!item) throw new AppError('Cannot delete batch: batch not found or remaining stock must be zero.', 400);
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
