import { ClientSession, Types } from 'mongoose';
import AppError from '../../utils/AppError';
import Branch from '../../models/Branch';
import Inventory from '../inventory/inventory.model';
import Recipe from '../recipe/recipe.model';
import Reservation, { IStockReservationItem } from './stockReservation.model';
import { ProductService } from '../product/product.service';
import Product from '../product/product.model';
import InventoryLog from '../inventory/inventoryLog.model';
import Deal from '../deal/deal.model';
import type { IOrder } from '../order/order.model';
import { runTransactionWithRetry } from '../../utils/transaction';

type Line = { menuItem: Types.ObjectId | string; quantity: number; isDeal?: boolean; dealId?: Types.ObjectId | string };
type BranchScope = { restaurantId: Types.ObjectId; branchId: Types.ObjectId };
type Allocation = IStockReservationItem & { menuItemId: Types.ObjectId };

function totals(items: IStockReservationItem[]) {
    const result = new Map<string, number>();
    for (const item of items) {
        const id = String(item.inventoryItemId);
        result.set(id, (result.get(id) ?? 0) + item.quantity);
    }
    return result;
}

export class StockService {
    private static async scope(branchId: Types.ObjectId | string, restaurantId?: Types.ObjectId, session?: ClientSession): Promise<BranchScope> {
        const branch = await Branch.findOne({ _id: branchId, ...(restaurantId && { restaurantId }) })
            .select('restaurantId').session(session ?? null).lean();
        if (!branch) throw new AppError('Order branch ownership mismatch.', 409);
        return { restaurantId: branch.restaurantId, branchId: branch._id };
    }

    private static async allocations(lines: Line[], scope: BranchScope, session?: ClientSession) {
        const result: Allocation[] = [];
        const products: { parent: Types.ObjectId; product: Types.ObjectId; units: number }[] = [];
        const dealIds = lines.filter(l => l.isDeal || l.dealId).map(l => l.dealId ?? l.menuItem);
        const deals = await Deal.find({ _id: { $in: dealIds }, restaurantId: scope.restaurantId, branchIds: scope.branchId,
            isDeleted: false }).select('items').session(session ?? null).lean();
        for (const line of lines) {
            const parent = new Types.ObjectId(line.dealId ?? line.menuItem);
            if (!Number.isSafeInteger(line.quantity) || line.quantity < 1) throw new AppError('Invalid order quantity.', 400);
            if (line.isDeal || line.dealId) {
                const deal = deals.find(d => d._id.equals(parent));
                if (!deal) throw new AppError('Ordered deal unavailable.', 409);
                for (const item of deal.items) products.push({ parent, product: item.productId, units: line.quantity * item.quantity });
            } else products.push({ parent, product: parent, units: line.quantity });
        }
        const ids = [...new Set(products.map(p => String(p.product)))];
        if (await Product.countDocuments({ _id: { $in: ids }, ...scope }).session(session ?? null) !== ids.length)
            throw new AppError('Ordered product ownership mismatch.', 409);
        const recipes = await Recipe.find({ ...scope, productId: { $in: ids } }).session(session ?? null).lean();
        const byProduct = new Map(recipes.map(r => [String(r.productId), r]));
        for (const product of products) {
            for (const ing of byProduct.get(String(product.product))?.ingredients ?? []) {
                if (!ing.isOptional) result.push({ menuItemId: product.parent, inventoryItemId: ing.inventoryItemId,
                    quantity: product.units * ing.quantityRequired });
            }
        }
        return result;
    }

    static async validateStockAvailability(items: Line[], branchId: string | Types.ObjectId) {
        const scope = await this.scope(branchId);
        const required = totals(await this.allocations(items, scope));
        const inventory = await Inventory.find({ ...scope, isActive: true, _id: { $in: [...required.keys()] } }).select('availableQuantity').lean();
        if (inventory.length !== required.size || inventory.some(i => i.availableQuantity < required.get(String(i._id))!))
            throw new AppError('Insufficient stock at the selected branch.', 409, 'OUT_OF_STOCK');
    }

    static async reserveStock(order: IOrder, session?: ClientSession, ttlMinutes = 10): Promise<void> {
        if (!session) return runTransactionWithRetry(s => this.reserveStock(order, s, ttlMinutes));
        const scope = await this.scope(order.branchId, order.restaurantId, session);
        const key = { orderId: order._id, branchId: scope.branchId };
        const existing = await Reservation.findOne(key).session(session);
        if (existing) {
            if (existing.status === 'RELEASED') throw new AppError('Reservation was released.', 409);
            return;
        }
        const items = await this.allocations(order.items, scope, session);
        // Insert the unique order claim before changing counters, including orders without recipe ingredients.
        await Reservation.create([{ ...key, items, status: 'RESERVED', expiresAt: new Date(Date.now()+ttlMinutes*60000),
            idempotencyKey: String(order._id) }], { session });
        for (const [id, quantity] of totals(items)) {
            const result = await Inventory.updateOne({ _id: id, ...scope, isActive: true, availableQuantity: { $gte: quantity } },
                { $inc: { reservedQuantity: quantity, availableQuantity: -quantity } }, { session });
            if (!result.modifiedCount) throw new AppError('Insufficient stock at the selected branch.', 409, 'OUT_OF_STOCK');
        }
        await this.refresh(items, scope, session);
    }

    private static async refresh(items: IStockReservationItem[], scope: BranchScope, session: ClientSession) {
        for (const id of totals(items).keys()) await ProductService.recalculateAvailabilityForIngredient(id, String(scope.branchId), session);
    }

    static async confirmStock(order: IOrder, session: ClientSession) {
        const scope = await this.scope(order.branchId, order.restaurantId, session);
        const reservation = await Reservation.findOne({ orderId: order._id, branchId: scope.branchId }).session(session);
        if (!reservation || reservation.status === 'RELEASED') throw new AppError('No active reservation for this order.', 409);
        if (reservation.status === 'CONFIRMED') return;
        let items = reservation.items;
        if (items.some(i => !i.menuItemId)) {
            const current = await this.allocations(order.items, scope, session);
            const expected = totals(items), actual = totals(current);
            if (actual.size !== expected.size || [...expected].some(([id,q]) => Math.abs((actual.get(id) ?? 0) - q) > 1e-8))
                throw new AppError('Legacy reservation differs from current recipe. Reconciliation required.', 409);
            items = current;
        }
        const breakdown: NonNullable<IOrder['costBreakdown']> = [];
        for (const line of items) {
            const item = await Inventory.findOne({ _id: line.inventoryItemId, ...scope }).session(session);
            if (!item || item.reservedQuantity + 1e-8 < line.quantity) throw new AppError('Reserved stock mismatch.', 409);
            let remaining = line.quantity;
            const batches = item.stockBatches.filter(b => !b.isDeleted && b.status === 'ACTIVE' && (!b.expiryDate || b.expiryDate > new Date()))
                .sort((a,b) => (a.expiryDate?.getTime() ?? Infinity) - (b.expiryDate?.getTime() ?? Infinity) || +a.createdAt - +b.createdAt);
            for (const batch of batches) {
                const used = Math.min(remaining, batch.remainingQty);
                if (used <= 0) continue;
                breakdown.push({ menuItemId: line.menuItemId!, inventoryItemId: line.inventoryItemId,
                    batchId: batch._id, quantityUsed: used, costPrice: batch.costPrice });
                batch.remainingQty -= used;
                if (batch.remainingQty === 0) batch.status = 'DEPLETED';
                remaining -= used;
                if (remaining <= 1e-8) break;
            }
            if (remaining > 1e-8) throw new AppError('Reserved batches cannot fulfill this order.', 409);
            item.reservedQuantity = Math.max(0, item.reservedQuantity - line.quantity);
            await item.save({ session });
        }
        if (breakdown.length) await InventoryLog.insertMany(breakdown.map(l => ({ type: 'CONSUME', inventoryItemId: l.inventoryItemId,
            batchId: l.batchId, quantity: -l.quantityUsed, costPrice: l.costPrice, referenceId: order._id,
            performedBy: order.createdBy ?? order.user, branchId: scope.branchId })), { session });
        order.costBreakdown = breakdown;
        order.totalCost = breakdown.reduce((sum,l) => sum + l.quantityUsed*l.costPrice, 0);
        const otherDiscounts = (order.discountAmount ?? 0) - (order.loyaltyDiscountAmount ?? 0);
        order.profit = Math.max(0, order.totalAmount - order.totalCost - order.tax - order.deliveryFee - otherDiscounts);
        await order.save({ session });
        reservation.status = 'CONFIRMED';
        await reservation.save({ session });
        await this.refresh(items, scope, session);
    }

    static async releaseStock(order: IOrder, session: ClientSession) {
        const scope = await this.scope(order.branchId, order.restaurantId, session);
        const reservation = await Reservation.findOne({ orderId: order._id, branchId: scope.branchId }).session(session);
        if (!reservation || reservation.status === 'RELEASED') return;
        if (reservation.status === 'RESERVED') {
            for (const [id, quantity] of totals(reservation.items)) {
                const changed = await Inventory.updateOne({ _id: id, ...scope, reservedQuantity: { $gte: quantity } },
                    { $inc: { reservedQuantity: -quantity, availableQuantity: quantity } }, { session });
                if (!changed.modifiedCount) throw new AppError('Reservation release mismatch.', 409);
            }
        } else {
            const costs = order.costBreakdown ?? [];
            const held = totals(reservation.items), consumed = totals(costs.map(c => ({ inventoryItemId: c.inventoryItemId, quantity: c.quantityUsed })));
            if (held.size !== consumed.size || [...held].some(([id,q]) => Math.abs((consumed.get(id) ?? 0) - q) > 1e-8))
                throw new AppError('Stock restoration requires verified batch allocations.', 409);
            for (const cost of costs) {
                const item = await Inventory.findOne({ _id: cost.inventoryItemId, ...scope }).session(session);
                const batch = item?.stockBatches.find(b => b._id.equals(cost.batchId));
                if (!item || !batch || batch.isDeleted) throw new AppError('Original stock batch unavailable for restoration.', 409);
                batch.remainingQty += cost.quantityUsed;
                if (batch.status === 'DEPLETED') batch.status = 'ACTIVE';
                await item.save({ session });
                await InventoryLog.create([{ type: 'REFUND', inventoryItemId: cost.inventoryItemId, batchId: cost.batchId,
                    quantity: cost.quantityUsed, costPrice: cost.costPrice, referenceId: order._id,
                    performedBy: order.createdBy ?? order.user, branchId: scope.branchId }], { session });
            }
        }
        reservation.status = 'RELEASED';
        await reservation.save({ session });
        await this.refresh(reservation.items, scope, session);
    }

    static async deductStockForOrder(order: IOrder, session: ClientSession) { return this.confirmStock(order, session); }
    static async restoreStockForOrder(order: IOrder, session: ClientSession) { return this.releaseStock(order, session); }
}
