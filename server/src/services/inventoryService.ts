/**
 * @deprecated This service is replaced by the new ingredient-based StockService.
 * Location: modules/stock/stock.service.ts
 * 
 * This file is kept only as a backwards-compatibility shim.
 * All new code should import StockService from '../modules/stock/stock.service'.
 */
import { ClientSession } from 'mongoose';
import type { IOrder } from '../modules/order/order.model';
import { StockService } from '../modules/stock/stock.service';

export class InventoryService {

    /**
     * @deprecated Use StockService.deductStockForOrder instead.
     * Validates stock by attempting a deduction within a transaction.
     */
    static async validateStockForOrder(_order: IOrder): Promise<void> {
        // In the new ingredient-based system, validation is built into the 
        // atomic deduction. This is now a no-op for backward compatibility.
        console.warn('[DEPRECATED] InventoryService.validateStockForOrder is deprecated. Use StockService.');
    }

    /**
     * @deprecated Use StockService.deductStockForOrder instead.
     */
    static async deductStockForOrder(
        order: IOrder,
        session?: ClientSession,
    ): Promise<void> {
        console.warn('[DEPRECATED] InventoryService.deductStockForOrder is deprecated. Use StockService.');
        if (!session) {
            throw new Error('InventoryService.deductStockForOrder now requires a session. Use StockService directly.');
        }
        await StockService.deductStockForOrder(order, session);
    }

    /**
     * @deprecated Use StockService.restoreStockForOrder instead.
     */
    static async rollbackStockForOrder(
        order: IOrder,
        session?: ClientSession,
    ): Promise<void> {
        console.warn('[DEPRECATED] InventoryService.rollbackStockForOrder is deprecated. Use StockService.');
        if (!session) {
            throw new Error('InventoryService.rollbackStockForOrder now requires a session. Use StockService directly.');
        }
        await StockService.restoreStockForOrder(order, session);
    }
}
