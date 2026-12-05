import mongoose, { ClientSession, Types } from 'mongoose';
import OrderModel from './order.model';
import { StockService } from '../stock/stock.service';
import { DealService } from '../deal/deal.service';
import { ChefService } from '../../services/kitchenService';
import AuditLogModel from '../../models/AuditLog';
import { runTransactionWithRetry } from '../../utils/transaction';
import LoyaltyService from '../loyalty/loyalty.service';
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
                    performedBy: order.createdBy ?? order.user,
                    restaurantId: order.restaurantId,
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
     * The reservation, order and audit events share one transaction.
     */
    static async handleOrderCreation(
        order: IOrder,
        session?: ClientSession
    ): Promise<void> {
        if (!session) return runTransactionWithRetry(s => this.handleOrderCreation(order, s));
        await this.publishEvent(order, 'ORDER_CREATED', session);
        const ttl = order.paymentMethod === 'STRIPE' && order.expiresAt
            ? Math.max(1, Math.ceil((order.expiresAt.getTime() - Date.now()) / 60000))
            : Number(process.env.STOCK_RESERVATION_TTL_MINUTES) || 10;
        await StockService.reserveStock(order, session, ttl);
        await this.publishEvent(order, 'STOCK_RESERVED', session);
        order.orderStatus = 'CREATED';
        await order.save({ session });
        await this.publishEvent(order, 'PAYMENT_PENDING', session);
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
        await ChefService.release(order, session);
        await StockService.releaseStock(order, session);
        await LoyaltyService.reverseCancelledRedemption(order, session);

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
