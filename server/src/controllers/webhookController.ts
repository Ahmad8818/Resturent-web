import { Request, Response } from 'express';
import stripe from '../config/stripe';
import OrderModel from '../models/Order';
import asyncHandler from '../utils/asyncHandler';

export const handleStripeWebhook = asyncHandler(async (req: Request, res: Response) => {
    const sig = req.headers['stripe-signature'] as string;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
        console.error('STRIPE_WEBHOOK_SECRET is not defined');
        return res.status(400).send('Webhook configuration missing');
    }

    let event;

    try {
        // Stripe requires the raw body for signature verification
        event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err: any) {
        console.error(`Webhook Signature Verification Failed: ${err.message}`);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
        case 'checkout.session.completed':
            const session = event.data.object as any;
            const orderId = session.metadata.orderId;

            if (orderId) {
                const order = await OrderModel.findById(orderId);
                if (order) {
                    order.paymentStatus = 'paid';
                    order.isPaid = true;
                    order.paidAt = new Date();
                    order.stripePaymentIntentId = session.payment_intent as string;
                    await order.save();
                    console.log(`Order ${order.orderCode} marked as PAID via Stripe.`);
                } else {
                    console.error(`Order with ID ${orderId} not found during webhook processing.`);
                }
            }
            break;
            
        case 'payment_intent.succeeded':
            // Logic for direct payment intent success if applicable
            break;

        case 'payment_intent.payment_failed':
            const failedIntent = event.data.object as any;
            const failedOrderId = failedIntent.metadata?.orderId;
            if (failedOrderId) {
                await OrderModel.findByIdAndUpdate(
                    failedOrderId,
                    { paymentStatus: 'failed' }
                );
            }
            break;

        default:
            console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
});
