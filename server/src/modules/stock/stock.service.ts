import mongoose, { ClientSession, Types } from 'mongoose';
import AppError from '../../utils/AppError';
import InventoryItemModel from '../inventory/inventory.model';
import RecipeModel from '../recipe/recipe.model';
import StockLogModel from './stockLog.model';
import StockReservationModel from './stockReservation.model';
import { ProductService } from '../product/product.service';

export class StockService {

    /**
     * Helper to calculate raw material requirements for order items.
     * Fetches all recipes in a single query and aggregates ingredients.
     */
    static async getIngredientRequirements(
        items: Array<{ menuItem: Types.ObjectId | string; quantity: number }>,
        branchId: string | Types.ObjectId,
        session?: ClientSession
    ): Promise<Map<string, number>> {
        const orderRequirements = new Map<string, number>();
        for (const item of items) {
            const productId = item.menuItem.toString();
            const existingQty = orderRequirements.get(productId) || 0;
            orderRequirements.set(productId, existingQty + item.quantity);
        }

        const productIds = Array.from(orderRequirements.keys());

        const recipes = await RecipeModel.find({
            productId: { $in: productIds },
            branchId: new Types.ObjectId(branchId)
        }).session(session || null as any);

        if (recipes.length !== productIds.length) {
            throw new AppError('One or more products in this order are missing a recipe configuration.', 400);
        }

        const ingredientRequirements = new Map<string, number>();
        for (const recipe of recipes) {
            const orderQty = orderRequirements.get(recipe.productId.toString()) || 0;
            
            for (const ingredient of recipe.ingredients) {
                if (ingredient.isOptional) continue;
                const invId = ingredient.inventoryItemId.toString();
                const requiredBaseUnit = ingredient.quantityRequired * orderQty;
                
                const existingReq = ingredientRequirements.get(invId) || 0;
                ingredientRequirements.set(invId, existingReq + requiredBaseUnit);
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
                throw new AppError('Insufficient ingredients in inventory to reserve for this order.', 409);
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

        // 2. Perform bulk deduction (reduce physical quantity and reserved quantity)
        const bulkOps = [];
        const stockLogs = [];

        for (const item of reservation.items) {
            bulkOps.push({
                updateOne: {
                    filter: {
                        _id: item.inventoryItemId,
                        branchId: new Types.ObjectId(branchId)
                    },
                    update: {
                        $inc: {
                            quantity: -item.quantity,
                            reservedQuantity: -item.quantity
                        }
                    }
                }
            });

            stockLogs.push({
                type: 'OUT',
                source: 'ORDER',
                itemId: item.inventoryItemId,
                quantity: item.quantity,
                referenceId: order._id,
                createdBy: order.createdBy || order.user || new Types.ObjectId(process.env.DEFAULT_RESTAURANT_ID as string),
                branchId: new Types.ObjectId(branchId)
            });
        }

        if (bulkOps.length > 0) {
            await InventoryItemModel.bulkWrite(bulkOps as any, { session });
            await StockLogModel.insertMany(stockLogs, { session });
        }

        // 3. Mark reservation as CONFIRMED
        reservation.status = 'CONFIRMED';
        await reservation.save({ session });

        // 4. Recalculate availability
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

        const bulkOps = [];
        const restoreLogs = [];

        if (reservation.status === 'RESERVED') {
            // Revert the reservation hold: reduce reserved quantity and increase available quantity
            for (const item of reservation.items) {
                bulkOps.push({
                    updateOne: {
                        filter: { _id: item.inventoryItemId, branchId: new Types.ObjectId(branchId) },
                        update: {
                            $inc: {
                                reservedQuantity: -item.quantity,
                                availableQuantity: item.quantity
                            }
                        }
                    }
                });
            }
        } else if (reservation.status === 'CONFIRMED') {
            // Revert physical stock deduction: increase physical quantity and available quantity
            for (const item of reservation.items) {
                bulkOps.push({
                    updateOne: {
                        filter: { _id: item.inventoryItemId, branchId: new Types.ObjectId(branchId) },
                        update: {
                            $inc: {
                                quantity: item.quantity,
                                availableQuantity: item.quantity
                            }
                        }
                    }
                });

                restoreLogs.push({
                    type: 'IN',
                    source: 'ORDER',
                    itemId: item.inventoryItemId,
                    quantity: item.quantity,
                    referenceId: new Types.ObjectId(orderId),
                    createdBy: userId || new Types.ObjectId(process.env.DEFAULT_RESTAURANT_ID as string),
                    branchId: new Types.ObjectId(branchId)
                });
            }
        }

        if (bulkOps.length > 0) {
            await InventoryItemModel.bulkWrite(bulkOps as any, { session });
            if (restoreLogs.length > 0) {
                await StockLogModel.insertMany(restoreLogs, { session });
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
