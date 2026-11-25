import mongoose, { ClientSession, Types } from 'mongoose';
import AppError from '../../utils/AppError';
import InventoryItemModel from '../inventory/inventory.model';
import RecipeModel from '../recipe/recipe.model';
import StockLogModel from './stockLog.model';
import StockReservationModel from './stockReservation.model';
import { ProductService } from '../product/product.service';
import InventoryLogModel from '../inventory/inventoryLog.model';
import DealModel from '../deal/deal.model';

export class StockService {

    static async validateStockAvailability(
        items: Array<{ menuItem: Types.ObjectId | string; quantity: number; isDeal?: boolean; dealId?: Types.ObjectId | string }>,
        branchId: string | Types.ObjectId
    ): Promise<void> {
        const requirements = await this.getIngredientRequirements(items, branchId);
        if (requirements.size === 0) return;

        const inventoryItems = await InventoryItemModel.find({
            _id: { $in: Array.from(requirements.keys()).map((id) => new Types.ObjectId(id)) },
            branchId: new Types.ObjectId(branchId),
        }).select('_id availableQuantity');
        const availableById = new Map(inventoryItems.map((item) => [item._id.toString(), item.availableQuantity]));

        for (const [inventoryItemId, requiredQuantity] of requirements) {
            if ((availableById.get(inventoryItemId) ?? 0) < requiredQuantity) {
                throw new AppError('This item is out of stock at the selected branch.', 409, 'OUT_OF_STOCK');
            }
        }
    }

    /**
     * Helper to calculate raw material requirements for order items.
     * Fetches all recipes in a single query and aggregates ingredients.
     */
    static async getIngredientRequirements(
        items: Array<{ menuItem: Types.ObjectId | string; quantity: number; isDeal?: boolean; dealId?: Types.ObjectId | string }>,
        branchId: string | Types.ObjectId,
        session?: ClientSession
    ): Promise<Map<string, number>> {
        const orderRequirements = new Map<string, number>();
        const dealIds = new Set<string>();
        const dealQuantities = new Map<string, number>();

        for (const item of items) {
            const menuItemId = item.menuItem?.toString();
            if (!menuItemId) continue;

            if (item.isDeal || item.dealId) {
                dealIds.add(menuItemId);
                dealQuantities.set(menuItemId, (dealQuantities.get(menuItemId) || 0) + item.quantity);
                continue;
            }

            const existingQty = orderRequirements.get(menuItemId) || 0;
            orderRequirements.set(menuItemId, existingQty + item.quantity);
        }

        const productIds = Array.from(orderRequirements.keys());

        const recipes = productIds.length > 0
            ? await RecipeModel.find({
                productId: { $in: productIds },
                branchId: new Types.ObjectId(branchId)
            }).session(session || null as any)
            : [];

        const recipeMap = new Map(recipes.map(recipe => [recipe.productId.toString(), recipe]));

        const ingredientRequirements = new Map<string, number>();

        for (const [productId, orderQty] of orderRequirements.entries()) {
            const recipe = recipeMap.get(productId);
            if (!recipe) {
                continue;
            }

            for (const ingredient of recipe.ingredients) {
                if (ingredient.isOptional) continue;
                const invId = ingredient.inventoryItemId.toString();
                const requiredBaseUnit = ingredient.quantityRequired * orderQty;

                const existingReq = ingredientRequirements.get(invId) || 0;
                ingredientRequirements.set(invId, existingReq + requiredBaseUnit);
            }
        }

        if (dealIds.size > 0) {
            const deals = await DealModel.find({
                _id: { $in: Array.from(dealIds).map(id => new Types.ObjectId(id)) },
                isDeleted: false
            }).session(session || null as any);

            for (const deal of deals) {
                if (!deal.items || deal.items.length === 0) continue;

                const dealQuantity = dealQuantities.get(deal._id.toString()) || 1;

            for (const dealItem of deal.items) {
                    const productId = dealItem.productId?.toString();
                    if (!productId) continue;

                    const recipe = await RecipeModel.findOne({
                        productId: new Types.ObjectId(productId),
                        branchId: new Types.ObjectId(branchId)
                    }).session(session || null as any);

                    if (!recipe) continue;

                    for (const ingredient of recipe.ingredients) {
                        if (ingredient.isOptional) continue;
                        const invId = ingredient.inventoryItemId.toString();
                        const requiredBaseUnit = ingredient.quantityRequired * dealItem.quantity * dealQuantity;

                        const existingReq = ingredientRequirements.get(invId) || 0;
                        ingredientRequirements.set(invId, existingReq + requiredBaseUnit);
                    }
                }
            }
        }

        return ingredientRequirements;
    }

    /**
     * STEP 1: reserveStock()
     * Atomically reserves stock for an entire order using per-document
     * findOneAndUpdate (Saga/compensation pattern). This approach eliminates
     * WriteConflict errors under high concurrency because each update is a
     * single-document atomic operation — no multi-document transaction needed.
     *
     * If any ingredient fails the availability check, all previously reserved
     * ingredients are compensated (rolled back) individually.
     */
    static async reserveStock(
        order: any, // IOrder type
        _session?: ClientSession, // Kept for API compatibility; NOT used internally
        ttlMinutes = 10
    ): Promise<void> {
        const branchId = order.branchId.toString();

        // 1. Calculate ingredient requirements (no session — read-only, no contention)
        const ingredientRequirements = await this.getIngredientRequirements(order.items, branchId);
        if (ingredientRequirements.size === 0) return; // Digital items or empty recipe configuration

        // 2. Reserve each ingredient atomically with findOneAndUpdate + compensation
        const reservedItems: Array<{ inventoryItemId: Types.ObjectId; quantity: number }> = [];

        for (const [inventoryItemId, totalRequired] of ingredientRequirements.entries()) {
            const result = await InventoryItemModel.findOneAndUpdate(
                {
                    _id: new Types.ObjectId(inventoryItemId),
                    branchId: new Types.ObjectId(branchId),
                    availableQuantity: { $gte: totalRequired } // Atomic concurrency guard
                },
                {
                    $inc: {
                        reservedQuantity: totalRequired,
                        availableQuantity: -totalRequired
                    }
                },
                { new: true }
            );

            if (!result) {
                // COMPENSATION: reverse all previously reserved ingredients
                await this.compensateReservations(reservedItems, branchId);
                throw new AppError('This item is out of stock at the selected branch.', 409, 'OUT_OF_STOCK');
            }

            reservedItems.push({
                inventoryItemId: new Types.ObjectId(inventoryItemId),
                quantity: totalRequired
            });
        }

        // 3. Create StockReservation document (idempotency key based on orderId)
        const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);
        await StockReservationModel.findOneAndUpdate(
            { orderId: order._id },
            {
                orderId: order._id,
                branchId: new Types.ObjectId(branchId),
                items: reservedItems,
                status: 'RESERVED',
                expiresAt,
                idempotencyKey: order._id.toString()
            },
            { upsert: true, new: true }
        );

        // 4. Trigger product availability recalculation (async fire & forget)
        for (const [inventoryItemId] of ingredientRequirements.entries()) {
            ProductService.recalculateAvailabilityForIngredient(inventoryItemId, branchId).catch(console.error);
        }
    }

    /**
     * Compensation helper: reverses successful reservations when a later
     * ingredient fails the availability check. Each reversal is a single
     * atomic findOneAndUpdate — no transaction needed.
     */
    private static async compensateReservations(
        reservedItems: Array<{ inventoryItemId: Types.ObjectId; quantity: number }>,
        branchId: string
    ): Promise<void> {
        for (const item of reservedItems) {
            try {
                await InventoryItemModel.findOneAndUpdate(
                    {
                        _id: item.inventoryItemId,
                        branchId: new Types.ObjectId(branchId)
                    },
                    {
                        $inc: {
                            reservedQuantity: -item.quantity,
                            availableQuantity: item.quantity
                        }
                    }
                );
            } catch (err) {
                console.error(`[StockService] CRITICAL: Failed to compensate reservation for ingredient ${item.inventoryItemId}:`, err);
                // Log but don't throw — best-effort compensation. Cleanup cron will fix any drift.
            }
        }
    }

    /**
     * STEP 2: confirmStock()
     * Converts a temporary reservation into a permanent stock deduction.
     * Hardened: performs strict FIFO batch-wise stock consumption and records cost breakdown & net profit.
     */
    static async confirmStock(
        order: any, // IOrder type
        session: ClientSession
    ): Promise<void> {
        const branchId = order.branchId.toString();

        // 1. Fetch the reservation
        const reservation = await StockReservationModel.findOne({
            orderId: order._id,
            branchId: new Types.ObjectId(branchId)
        }).session(session);

        if (!reservation) {
            throw new AppError('Stock reservation not found for this order.', 404);
        }

        // Idempotency: if already confirmed, do nothing
        if (reservation.status === 'CONFIRMED') {
            console.log(`[StockService] Reservation for order ${order.orderCode} already confirmed.`);
            return;
        }

        if (reservation.status === 'RELEASED') {
            throw new AppError('Cannot confirm a reservation that has already been released.', 400);
        }

        // 2. Perform FIFO deduction by looping through order items and their recipes
        const costBreakdown: any[] = [];
        const inventoryLogs: any[] = [];

        const consumeIngredient = async (
            ingredient: any,
            multiplier: number,
            menuItemId: Types.ObjectId | string
        ) => {
            if (ingredient.isOptional) return;

            const neededQty = ingredient.quantityRequired * multiplier;

            const itemDoc = await InventoryItemModel.findOne({
                _id: ingredient.inventoryItemId,
                branchId: new Types.ObjectId(branchId)
            }).session(session);

            if (!itemDoc) {
                throw new AppError(`Ingredient ${ingredient.inventoryItemId} not found in inventory`, 404);
            }

            if (itemDoc.quantity < neededQty) {
                throw new AppError(`Insufficient stock for ingredient ${itemDoc.name}. Available: ${itemDoc.quantity}, Needed: ${neededQty}`, 409);
            }

            let remainingToDeduct = neededQty;

            const sortedBatches = itemDoc.stockBatches
                .filter(b => !b.isDeleted && b.status === 'ACTIVE')
                .sort((a, b) => {
                    const dateA = a.expiryDate ? new Date(a.expiryDate).getTime() : Infinity;
                    const dateB = b.expiryDate ? new Date(b.expiryDate).getTime() : Infinity;
                    if (dateA !== dateB) {
                        return dateA - dateB;
                    }
                    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
                });

            for (const batch of sortedBatches) {
                if (remainingToDeduct <= 0) break;

                const dbBatch = itemDoc.stockBatches.find(b => b._id.toString() === batch._id.toString());
                if (!dbBatch) continue;

                if (dbBatch.remainingQty >= remainingToDeduct) {
                    dbBatch.remainingQty -= remainingToDeduct;
                    costBreakdown.push({
                        menuItemId,
                        inventoryItemId: itemDoc._id,
                        batchId: dbBatch._id,
                        quantityUsed: remainingToDeduct,
                        costPrice: dbBatch.costPrice
                    });
                    inventoryLogs.push({
                        type: 'CONSUME',
                        inventoryItemId: itemDoc._id,
                        batchId: dbBatch._id,
                        quantity: -remainingToDeduct,
                        costPrice: dbBatch.costPrice,
                        referenceId: order._id,
                        performedBy: order.createdBy || order.user || new Types.ObjectId(process.env.DEFAULT_RESTAURANT_ID as string),
                        branchId: new Types.ObjectId(branchId)
                    });
                    if (dbBatch.remainingQty === 0) {
                        dbBatch.status = 'DEPLETED';
                    }
                    remainingToDeduct = 0;
                } else {
                    const consumed = dbBatch.remainingQty;
                    dbBatch.remainingQty = 0;
                    dbBatch.status = 'DEPLETED';
                    costBreakdown.push({
                        menuItemId,
                        inventoryItemId: itemDoc._id,
                        batchId: dbBatch._id,
                        quantityUsed: consumed,
                        costPrice: dbBatch.costPrice
                    });
                    inventoryLogs.push({
                        type: 'CONSUME',
                        inventoryItemId: itemDoc._id,
                        batchId: dbBatch._id,
                        quantity: -consumed,
                        costPrice: dbBatch.costPrice,
                        referenceId: order._id,
                        performedBy: order.createdBy || order.user || new Types.ObjectId(process.env.DEFAULT_RESTAURANT_ID as string),
                        branchId: new Types.ObjectId(branchId)
                    });
                    remainingToDeduct -= consumed;
                }
            }

            if (remainingToDeduct > 0) {
                throw new AppError('FIFO deduction engine mismatch with available quantity.', 500);
            }

            await itemDoc.save({ session });
        };

        for (const orderItem of order.items) {
            if (orderItem.isDeal || orderItem.dealId) {
                const dealId = orderItem.dealId ? orderItem.dealId : orderItem.menuItem;
                const deal = await DealModel.findOne({ _id: dealId, isDeleted: false }).session(session);
                if (!deal) {
                    throw new AppError(`Deal ${dealId} not found while confirming stock.`, 404);
                }

                for (const dealItem of deal.items) {
                    const recipe = await RecipeModel.findOne({
                        productId: dealItem.productId,
                        branchId: new Types.ObjectId(branchId)
                    }).session(session);
                    if (!recipe) continue;

                    const multiplier = orderItem.quantity * dealItem.quantity;
                    for (const ingredient of recipe.ingredients) {
                        await consumeIngredient(ingredient, multiplier, orderItem.menuItem);
                    }
                }
            } else {
                const recipe = await RecipeModel.findOne({
                    productId: orderItem.menuItem,
                    branchId: new Types.ObjectId(branchId)
                }).session(session);
                if (!recipe) continue;

                for (const ingredient of recipe.ingredients) {
                    await consumeIngredient(ingredient, orderItem.quantity, orderItem.menuItem);
                }
            }
        }

        // Decrement reservedQuantity for all reservation ingredients once after physical deduction
        for (const reservedItem of reservation.items) {
            const itemDoc = await InventoryItemModel.findOne({
                _id: reservedItem.inventoryItemId,
                branchId: new Types.ObjectId(branchId)
            }).session(session);

            if (!itemDoc) continue;
            itemDoc.reservedQuantity = Math.max(0, itemDoc.reservedQuantity - reservedItem.quantity);
            await itemDoc.save({ session });
        }

        // 3. Write all InventoryLogs
        if (inventoryLogs.length > 0) {
            await InventoryLogModel.insertMany(inventoryLogs, { session });
        }

        // 4. Update the order with cost and profit details
        const totalCost = costBreakdown.reduce((sum, item) => sum + (item.quantityUsed * item.costPrice), 0);
        order.costBreakdown = costBreakdown;
        order.totalCost = totalCost;

        // profit = totalAmount - totalCost - tax - deliveryFee - discount
        const tax = order.tax || 0;
        const deliveryFee = order.deliveryFee || 0;
        const discount = order.discountAmount || 0;
        
        order.profit = Math.max(0, order.totalAmount - totalCost - tax - deliveryFee - discount);

        await order.save({ session });

        // 5. Mark reservation as CONFIRMED
        reservation.status = 'CONFIRMED';
        await reservation.save({ session });

        // 6. Recalculate availability
        for (const item of reservation.items) {
            ProductService.recalculateAvailabilityForIngredient(item.inventoryItemId.toString(), branchId).catch(console.error);
        }
    }

    /**
     * STEP 3: releaseStock()
     * Safely restores inventory when an order fails or is cancelled.
     */
    static async releaseStock(
        order: any, // IOrder type
        session: ClientSession
    ): Promise<void> {
        const branchId = order.branchId.toString();
        await this.releaseStockForOrderId(order._id, branchId, order.createdBy || order.user, session);
    }

    /**
     * Shared helper to release stock reservation by orderId.
     * Handles both RESTORE (if already CONFIRMED) and RELEASE (if RESERVED).
     * Production Upgrade: returns stock back to the original batches and logs a REFUND inventory transaction log.
     */
    static async releaseStockForOrderId(
        orderId: Types.ObjectId | string,
        branchId: string,
        userId: any,
        session: ClientSession
    ): Promise<void> {
        const reservation = await StockReservationModel.findOne({
            orderId: new Types.ObjectId(orderId),
            branchId: new Types.ObjectId(branchId)
        }).session(session);

        if (!reservation) {
            console.log(`[StockService] No reservation found for order ${orderId}. Nothing to release.`);
            return;
        }

        // Idempotency: if already released, do nothing
        if (reservation.status === 'RELEASED') {
            console.log(`[StockService] Reservation for order ${orderId} already released.`);
            return;
        }

        // Load the order to get the cost breakdown for restoration
        const OrderModel = (await import('../order/order.model')).default;
        const order = await OrderModel.findById(orderId).session(session);

        if (reservation.status === 'RESERVED') {
            // Revert reservation hold: reduce reserved quantity and increase available quantity
            for (const item of reservation.items) {
                const itemDoc = await InventoryItemModel.findOne({
                    _id: item.inventoryItemId,
                    branchId: new Types.ObjectId(branchId)
                }).session(session);
                if (itemDoc) {
                    itemDoc.reservedQuantity = Math.max(0, itemDoc.reservedQuantity - item.quantity);
                    await itemDoc.save({ session });
                }
            }
        } else if (reservation.status === 'CONFIRMED' && order && order.costBreakdown && order.costBreakdown.length > 0) {
            // Revert physical stock deduction and return to original batches
            const logsToInsert = [];
            for (const costItem of order.costBreakdown) {
                const itemDoc = await InventoryItemModel.findOne({
                    _id: costItem.inventoryItemId,
                    branchId: new Types.ObjectId(branchId)
                }).session(session);

                if (itemDoc) {
                    const dbBatch = itemDoc.stockBatches.find(b => b._id.toString() === costItem.batchId.toString());
                    if (dbBatch) {
                        dbBatch.remainingQty += costItem.quantityUsed;
                        if (dbBatch.remainingQty > 0) {
                            dbBatch.status = 'ACTIVE';
                        }
                    } else {
                        // Fallback: if batch was somehow deleted, add it back
                        itemDoc.stockBatches.push({
                            _id: costItem.batchId,
                            quantity: costItem.quantityUsed,
                            remainingQty: costItem.quantityUsed,
                            costPrice: costItem.costPrice,
                            status: 'ACTIVE',
                            isDeleted: false,
                            createdAt: new Date()
                        });
                    }
                    await itemDoc.save({ session });

                    logsToInsert.push({
                        type: 'REFUND',
                        inventoryItemId: costItem.inventoryItemId,
                        batchId: costItem.batchId,
                        quantity: costItem.quantityUsed,
                        costPrice: costItem.costPrice,
                        referenceId: new Types.ObjectId(orderId),
                        performedBy: userId || new Types.ObjectId(process.env.DEFAULT_RESTAURANT_ID as string),
                        branchId: new Types.ObjectId(branchId)
                    });
                }
            }
            if (logsToInsert.length > 0) {
                await InventoryLogModel.insertMany(logsToInsert, { session });
            }
        }

        // Update reservation status to RELEASED
        reservation.status = 'RELEASED';
        await reservation.save({ session });

        // Trigger availability updates
        for (const item of reservation.items) {
            ProductService.recalculateAvailabilityForIngredient(item.inventoryItemId.toString(), branchId).catch(console.error);
        }
    }

    /**
     * Deprecated wrappers to preserve compatibility during code transition.
     */
    static async deductStockForOrder(order: any, session: ClientSession): Promise<void> {
        console.warn('[DEPRECATED] deductStockForOrder is deprecated. Use confirmStock instead.');
        await this.confirmStock(order, session);
    }

    static async restoreStockForOrder(order: any, session: ClientSession): Promise<void> {
        console.warn('[DEPRECATED] restoreStockForOrder is deprecated. Use releaseStock instead.');
        await this.releaseStock(order, session);
    }
}
