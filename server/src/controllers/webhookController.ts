import { Request, Response } from 'express';
import { Types } from 'mongoose';
import Stripe from 'stripe';
import stripe from '../config/stripe';
import Order from '../modules/order/order.model';
import Idempotency from '../models/Idempotency';
import asyncHandler from '../utils/asyncHandler';
import { OrderOrchestrator } from '../modules/order/order.orchestrator';
import { runTransactionWithRetry } from '../utils/transaction';
import socketEvents from '../websocket/socketEvents';

export const handleStripeWebhook = asyncHandler(async (req: Request, res: Response) => {
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    const signature = req.get('stripe-signature');
    if (!secret) return res.status(503).json({ received: false });
    if (!signature || !Buffer.isBuffer(req.body)) return res.status(400).json({ received: false });
    let event: Stripe.Event;
    try {
        event = stripe.webhooks.constructEvent(req.body, signature, secret);
    } catch {
        return res.status(400).json({ received: false });
    }
    if (event.type !== 'checkout.session.completed' && event.type !== 'checkout.session.async_payment_succeeded')
        return res.json({ received: true });
    const payment = event.data.object;
    if (payment.payment_status !== 'paid') return res.json({ received: true });

    const { restaurantId, branchId, orderId, orderCode } = payment.metadata ?? {};
    const intent = typeof payment.payment_intent === 'string' ? payment.payment_intent : payment.payment_intent?.id;
    const key = 'stripe:settlement:' + payment.id;
    const ownershipValid = [restaurantId, branchId, orderId].every(id => typeof id === 'string' && Types.ObjectId.isValid(id));
    const scope = ownershipValid ? { restaurantId, branchId, orderId } : {};
    const evidence = { eventId: event.id, paymentIntentId: intent, amountMinor: payment.amount_total, currency: payment.currency };
    // Persist provider evidence before fulfillment. A process interruption leaves a recoverable claim.
    await Idempotency.updateOne({ key }, { $setOnInsert: {
        key, ...scope, providerSessionId: payment.id, state: 'claimed', responsePayload: evidence,
    } }, { upsert: true });
    const confirmed = await runTransactionWithRetry(async session => {
        const entry = await Idempotency.findOne({ key }).session(session).orFail();
        if (entry.state === 'completed') return;
        const order = ownershipValid ? await Order.findOne({ _id: orderId, restaurantId, branchId, orderCode,
            paymentMethod: 'STRIPE' }).session(session) : null;
        const claim = order && await Idempotency.exists({ ...scope, key: /^checkout:v2:/ }).session(session);
        const pricing = order?.customerPricing ?? order;
        if (!order || !pricing || !claim || !intent || payment.currency?.toUpperCase() !== pricing.currency ||
            payment.amount_total !== Math.round(pricing.totalAmount * 100) ||
            (order.stripeCheckoutSessionId && order.stripeCheckoutSessionId !== payment.id) ||
            (order.isPaid && order.stripePaymentIntentId !== intent) || order.orderStatus === 'CANCELLED') {
            entry.state = 'reconciliation';
            entry.responsePayload = { ...evidence, reason: 'Payment and local order require comparison' };
            await entry.save({ session });
            return;
        }
        await OrderOrchestrator.handlePaymentSuccess(order, session, {
            stripeCheckoutSessionId: payment.id, stripePaymentIntentId: intent,
        });
        entry.state = 'completed';
        await entry.save({ session });
        return order;
    });
    if (confirmed) socketEvents.broadcastOrderCreated(String(confirmed.branchId), confirmed);
    return res.json({ received: true });
});
