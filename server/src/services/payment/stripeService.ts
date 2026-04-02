import { ClientSession } from 'mongoose';
import stripe from '../../config/stripe';
import { IOrder } from '../../models/Order';
import { IPaymentService, PaymentHandlerResponse } from './types';

export class StripeService implements IPaymentService {
    async handlePayment(
        order: IOrder,
        session: ClientSession
    ): Promise<PaymentHandlerResponse> {
        try {
            // 1. Create Line Items for Stripe
            const lineItems = order.items.map((item) => ({
                price_data: {
                    currency: 'usd',
                    product_data: {
                        name: item.name,
                        images: [item.image],
                    },
                    unit_amount: Math.round(item.price * 100), // In cents
                },
                quantity: item.quantity,
            }));

            // Add Tax & Delivery as line items for absolute clarity in Stripe UI
            if (order.tax > 0) {
                lineItems.push({
                    price_data: {
                        currency: 'usd',
                        product_data: { 
                            name: 'Tax',
                            images: []
                        },
                        unit_amount: Math.round(order.tax * 100),
                    },
                    quantity: 1,
                });
            }

            if (order.deliveryFee > 0) {
                lineItems.push({
                    price_data: {
                        currency: 'usd',
                        product_data: { 
                            name: 'Delivery Fee',
                            images: []
                        },
                        unit_amount: Math.round(order.deliveryFee * 100),
                    },
                    quantity: 1,
                });
            }

            // 2. Create Checkout Session
            const stripeSession = await stripe.checkout.sessions.create({
                payment_method_types: ['card'],
                line_items: lineItems,
                mode: 'payment',
                success_url: `${process.env.FRONTEND_URL}/order-success?orderCode=${order.orderCode}`,
                cancel_url: `${process.env.FRONTEND_URL}/checkout`,
                metadata: {
                    orderId: order._id.toString(),
                    orderCode: order.orderCode,
                },
            });

            // 3. Update Order with Session ID (transaction session is already active)
            order.stripeCheckoutSessionId = stripeSession.id;
            order.paymentStatus = 'pending';
            await order.save({ session });

            return {
                success: true,
                order,
                checkoutUrl: stripeSession.url as string,
            };
        } catch (error: any) {
            console.error('Stripe Payment Error:', error);
            throw error;
        }
    }
}
