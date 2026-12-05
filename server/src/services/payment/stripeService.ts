import stripe from '../../config/stripe';
import { IOrder } from '../../modules/order/order.model';
import { IPaymentService, PaymentHandlerResponse } from './types';

export class StripeService implements IPaymentService {
    /**
     * Creates a Stripe Checkout Session.
     * Pure logic: No database mutations happen here.
     */
    async handlePayment(
        order: IOrder
    ): Promise<PaymentHandlerResponse> {
        const pricing = order.customerPricing ?? order;
        const currency = pricing.currency?.toLowerCase() ?? 'pkr';
        const lineItems = order.items.map((item, i) => {
            const lineItem = {
                price_data: {
                    currency,
                    product_data: {
                        name: item.name,
                        images: item.image ? [item.image] : [],
                        metadata: {
                            orderItemId: item.menuItem.toString(),
                        }
                    },
                    unit_amount: Math.round((order.customerPricing ? order.customerPricing.unitPrices[i] : item.price) * 100),
                },
                quantity: item.quantity,
            };
            return lineItem;
        });

        // Tax & Delivery
        if (pricing.tax > 0) {
            lineItems.push({
                price_data: {
                    currency,
                    product_data: {
                        name: 'Tax',
                        images: [],
                        metadata: { orderItemId: 'tax' }
                    },
                    unit_amount: Math.round(pricing.tax * 100)
                },
                quantity: 1,
            });
        }

        if (pricing.deliveryFee > 0) {
            lineItems.push({
                price_data: {
                    currency,
                    product_data: {
                        name: 'Delivery Fee',
                        images: [],
                        metadata: { orderItemId: 'delivery' }
                    },
                    unit_amount: Math.round(pricing.deliveryFee * 100)
                },
                quantity: 1,
            });
        }


        const stripeSession = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: lineItems,
            mode: 'payment',
            expires_at: Math.floor(order.expiresAt!.getTime() / 1000),
            success_url: `${process.env.FRONTEND_URL}/order-success?orderCode=${encodeURIComponent(order.orderCode)}`,
            cancel_url: `${process.env.FRONTEND_URL}/checkout`,
            metadata: {
                orderId: order._id.toString(),
                restaurantId: String(order.restaurantId), branchId: String(order.branchId),
                orderCode: order.orderCode,
            },
        }, { idempotencyKey: 'checkout:' + order._id });
        if (!stripeSession.url) throw new Error('Checkout URL unavailable.');

        // Return response (Webhook will handle DB updates)
        return {
            success: true,
            order,
            providerSessionId: stripeSession.id,
            checkoutUrl: stripeSession.url,
        };
    }
}
