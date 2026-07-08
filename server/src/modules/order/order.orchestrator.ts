import mongoose, { ClientSession, Types } from 'mongoose';
import OrderModel from './order.model';
import { StockService } from '../stock/stock.service';
import { DealService } from '../deal/deal.service';
import AuditLogModel from '../../models/AuditLog';
import AppError from '../../utils/AppError';
import type { IOrder } from './order.model';

export type OrderEvent =
    | 'ORDER_CREATED'
    | 'STOCK_RESERVED'
    | 'PAYMENT_PENDING'
    | 'PAYMENT_SUCCESS'
    | 'STOCK_CONFIRMED'
    | 'ORDER_CANCELLED'
    | 'STOCK_RELEASED';

export class OrderOrchestrator {
    /**
     * Publishes internal state-machine events for audit logging and side effects.
     */
    static async publishEvent(
        order: IOrder,
        event: OrderEvent,
        session?: ClientSession
    ): Promise<void> {
        console.log(`[OrderOrchestrator] EVENT: ${event} for Order ${order.orderCode} (ID: ${order._id})`);

        // Record the event in the audit log collection
        await AuditLogModel.create(
            [
                {
                    action: event,
                    performedBy: order.createdBy || order.user || new Types.ObjectId(process.env.DEFAULT_RESTAURANT_ID as string),
                    branch: order.branchId,
                    resourceType: 'ORDER',
                    resourceId: order._id,
                    details: {
                        orderCode: order.orderCode,
                        orderStatus: order.orderStatus,
                        paymentStatus: order.paymentStatus
                    }
                }
            ],
            { session }
        );
    }

    /**
     * Handles initial order checkout and stock reservation.
     * Uses Saga/compensation pattern for reserveStock (no multi-document
     * transaction needed — eliminates WriteConflict under high concurrency).
     * Session is optional and used only for audit log writes if provided.
     */
    static async handleOrderCreation(
        order: IOrder,
        session?: ClientSession
    ): Promise<void> {
        // 1. Emit ORDER_CREATED
        await this.publishEvent(order, 'ORDER_CREATED', session);

        try {
            // 2. Reserve Stock (Saga pattern — NO session, NO transaction)
            const reservationTTL = parseInt(process.env.STOCK_RESERVATION_TTL_MINUTES || '10', 10);
            await StockService.reserveStock(order, undefined, reservationTTL);

            // 3. Emit STOCK_RESERVED
            await this.publishEvent(order, 'STOCK_RESERVED', session);

            // 4. Update order state to CREATED (initially created, stock held)
            order.orderStatus = 'CREATED';
            order.statusHistory.push({ status: 'CREATED', time: new Date() });
            await order.save({ session });

            // 5. Emit PAYMENT_PENDING
            await this.publishEvent(order, 'PAYMENT_PENDING', session);
        } catch (err) {
            console.error(`[OrderOrchestrator] Stock reservation failed for order ${order.orderCode}:`, err);
            // Re-throw to caller
            throw err;
        }
    }

    /**
     * Handles payment success confirmation.
     * Converts stock reservation to permanent deduction.
     * Transactional.
     */
    static async handlePaymentSuccess(
        order: IOrder,
        session: ClientSession,
        paymentDetails?: { stripePaymentIntentId?: string; stripeCheckoutSessionId?: string; isBankTransfer?: boolean }
    ): Promise<IOrder> {
        // 1. Check if already processed (Idempotency)
        if (order.paymentStatus === 'paid') {
            console.log(`[OrderOrchestrator] Order ${order.orderCode} already paid. Skipping payment processing.`);
            return order;
        }

        // 2. Emit PAYMENT_SUCCESS
        await this.publishEvent(order, 'PAYMENT_SUCCESS', session);

        // 3. Confirm Stock Deduction (STEP 2 of reservation lifecycle)
        await StockService.confirmStock(order, session);
        await DealService.recordDealUsage(order, session);

        // 4. Emit STOCK_CONFIRMED
        await this.publishEvent(order, 'STOCK_CONFIRMED', session);

        // 5. Update Order payment & operational status
        order.paymentStatus = 'paid';
        order.isPaid = true;
        order.paidAt = new Date();
        order.orderStatus = 'CONFIRMED';
        order.statusHistory.push({ status: 'CONFIRMED', time: new Date() });

        if (paymentDetails) {
            if (paymentDetails.stripePaymentIntentId) order.stripePaymentIntentId = paymentDetails.stripePaymentIntentId;
            if (paymentDetails.stripeCheckoutSessionId) order.stripeCheckoutSessionId = paymentDetails.stripeCheckoutSessionId;
        }

        await order.save({ session });

        return order;
    }

    /**
     * Handles order cancellation or payment failure.
     * Releases or restores stock back to inventory.
     * Transactional.
     */
    static async handleOrderCancelled(
        order: IOrder,
        session: ClientSession
    ): Promise<IOrder> {
        // Idempotency: if already cancelled and not modified in this session, skip
        if (order.orderStatus === 'CANCELLED' && !order.isModified('orderStatus')) {
            return order;
        }

        // 1. Emit ORDER_CANCELLED
        await this.publishEvent(order, 'ORDER_CANCELLED', session);

        // 2. Release Stock Reservation (STEP 3 of reservation lifecycle)
        await StockService.releaseStock(order, session);

        // 3. Emit STOCK_RELEASED
        await this.publishEvent(order, 'STOCK_RELEASED', session);

        // 4. Update order status
        order.orderStatus = 'CANCELLED';
        order.statusHistory.push({ status: 'CANCELLED', time: new Date() });
        await order.save({ session });

        return order;
    }
}
export default OrderOrchestrator;
