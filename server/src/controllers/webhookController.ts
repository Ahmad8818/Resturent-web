import { Request, Response } from 'express';
import mongoose from 'mongoose';
import stripe from '../config/stripe';
import OrderModel from '../modules/order/order.model';
import asyncHandler from '../utils/asyncHandler';
import { StockService } from '../modules/stock/stock.service';
import { OrderOrchestrator } from '../modules/order/order.orchestrator';
import { runTransactionWithRetry } from '../utils/transaction';

export const handleStripeWebhook = asyncHandler(async (req: Request, res: Response) => {
    const sig = req.headers['stripe-signature'] as string;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
        console.error('[Webhook] CRITICAL: STRIPE_WEBHOOK_SECRET is missing');
        return res.status(400).send('Webhook configuration missing');
    }

    let event;
    try {
        event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err: any) {
        console.error(`[Webhook] ERROR: Signature Verification Failed: ${err.message}`);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    console.log(`[Webhook] Received event: ${event.type}`);

    try {
        switch (event.type) {
            case 'checkout.session.completed': {
                const sessionPayload = event.data.object as any;

                // 1. RE-FETCH SESSION FROM STRIPE (Security: Source of Truth)
                const session = await stripe.checkout.sessions.retrieve(sessionPayload.id, {
                    expand: ['payment_intent']
                });

                const { orderId, orderCode } = session.metadata || {};
                if (!orderId) {
                    console.error('[Webhook] ERROR: Missing orderId in session metadata');
                    return res.status(200).json({ received: true });
                }

                // 2. ATOMIC IDEMPOTENCY CHECK & LOCK
                const order = await OrderModel.findOneAndUpdate(
                    { _id: orderId, paymentStatus: { $ne: 'paid' } },
                    { $set: { updatedAt: new Date() } },
                    { new: true }
                );

                if (!order) {
                    console.log(`[Webhook] INFO: Order ${orderCode} already processed or missing. Skipping.`);
                    return res.status(200).json({ received: true });
                }

                // 3. VALIDATE PAYMENT STATUS
                if (session.payment_status !== 'paid') {
                    console.warn(`[Webhook] WARNING: Session for ${orderCode} is not paid. Status: ${session.payment_status}`);
                    return res.status(200).json({ received: true });
                }

                // 4. ATOMIC INGREDIENT-BASED STOCK DEDUCTION & CONFIRMATION (New system)
                try {
                    await runTransactionWithRetry(async (dbSession) => {
                        await OrderOrchestrator.handlePaymentSuccess(order, dbSession, {
                            stripePaymentIntentId: typeof session.payment_intent === 'string'
                                ? session.payment_intent
                                : (session.payment_intent as any)?.id,
                            stripeCheckoutSessionId: session.id
                        });
                    });
                    console.log(`[Webhook] SUCCESS: Order ${orderCode} finalized with ingredient deduction.`);
                } catch (stockError: any) {
                    console.error(`[Webhook] CRITICAL: Stock confirmation failed for ${orderCode} AFTER payment:`, stockError.message);

                    // AUTO-REFUND Logic
                    if (session.payment_intent) {
                        const piId = typeof session.payment_intent === 'string'
                            ? session.payment_intent
                            : (session.payment_intent as any).id;

                        await stripe.refunds.create({
                            payment_intent: piId,
                            reason: 'requested_by_customer',
                            metadata: { reason: 'Insufficient Ingredients or Reservation Expired', orderCode: orderCode || '' }
                        });
                        console.log(`[Webhook] REFUND TRIGGERED for ${orderCode} due to stock confirmation error.`);
                    }

                    // Cancel Order and release stock
                    try {
                        await runTransactionWithRetry(async (cancelSession) => {
                            order.paymentStatus = 'failed';
                            await OrderOrchestrator.handleOrderCancelled(order, cancelSession);
                        });
                    } catch (err: any) {
                        console.error('[Webhook] Failed to cancel order during refund rollback:', err.message);
                    }
                }
                break;
            }

            case 'checkout.session.expired': {
                const sessionPayload = event.data.object as any;
                const session = await stripe.checkout.sessions.retrieve(sessionPayload.id);
                const { orderId, orderCode } = session.metadata || {};

                if (!orderId) {
                    console.error('[Webhook] ERROR: Missing orderId in session metadata');
                    return res.status(200).json({ received: true });
                }

                const order = await OrderModel.findOneAndUpdate(
                    { _id: orderId, paymentStatus: { $ne: 'paid' }, orderStatus: { $ne: 'CANCELLED' } },
                    { $set: { paymentStatus: 'failed', updatedAt: new Date() } },
                    { new: true }
                );

                if (!order) {
                    console.log(`[Webhook] INFO: Order ${orderCode} already cancelled or paid. Skipping.`);
                    return res.status(200).json({ received: true });
                }

                try {
                    await runTransactionWithRetry(async (dbSession) => {
                        await OrderOrchestrator.handleOrderCancelled(order, dbSession);
                    });
                    console.log(`[Webhook] SUCCESS: Expired session cancelled order ${orderCode} and released stock.`);
                } catch (cancelError: any) {
                    console.error(`[Webhook] Failed to cancel order on session expiry for ${orderCode}:`, cancelError.message);
                }
                break;
            }

            case 'payment_intent.payment_failed': {
                const intent = event.data.object as any;
                const orderId = intent.metadata?.orderId;
                if (orderId) {
                    const order = await OrderModel.findById(orderId);
                    if (order) {
                        try {
                            await runTransactionWithRetry(async (dbSession) => {
                                order.paymentStatus = 'failed';
                                await OrderOrchestrator.handleOrderCancelled(order, dbSession);
                            });
                        } catch (cancelError: any) {
                            console.error('[Webhook] Failed to cancel order on payment failure:', cancelError.message);
                        }
                    }
                    console.log(`[Webhook] FAILED: Payment failed for Order ID ${orderId}`);
                }
                break;
            }

            default:
                console.log(`[Webhook] Unhandled event type: ${event.type}`);
        }
    } catch (err: any) {
        console.error(`[Webhook] UNHANDLED ERROR processing event ${event.type}:`, err.message);
        return res.status(500).send('Internal Server Error');
    }

    res.json({ received: true });
});
