import stripe from '../../config/stripe';
import { IOrder } from '../../models/Order';
import { IPaymentService, PaymentHandlerResponse } from './types';

export class StripeService implements IPaymentService {
    /**
     * Creates a Stripe Checkout Session.
     * Pure logic: No database mutations happen here.
     */
    async handlePayment(
        order: IOrder
    ): Promise<PaymentHandlerResponse> {
        try {
            const lineItems = order.items.map((item) => ({
                price_data: {
                    currency: 'usd',
                    product_data: {
                        name: item.name,
                        images: item.image ? [item.image] : [],
                        metadata: {
                            orderItemId: item.menuItem.toString(),
                        }
                    },
                    unit_amount: Math.round(item.price * 100),
                },
                quantity: item.quantity,
            }));

            // Tax & Delivery
            if (order.tax > 0) {
                lineItems.push({
                    price_data: { 
                        currency: 'usd', 
                        product_data: { 
                            name: 'Tax',
                            images: [],
                            metadata: { orderItemId: 'tax' }
                        }, 
                        unit_amount: Math.round(order.tax * 100) 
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
                            images: [],
                            metadata: { orderItemId: 'delivery' }
                        }, 
                        unit_amount: Math.round(order.deliveryFee * 100) 
                    },
                    quantity: 1,
                });
            }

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

            // Return response (Webhook will handle DB updates)
            return {
                success: true,
                order,
                checkoutUrl: stripeSession.url as string,
            };
        } catch (error: any) {
            console.error('[StripeService] Error creating session:', error.message);
            throw error;
        }
    }
}
