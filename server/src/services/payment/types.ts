import { IOrder } from '../../modules/order/order.model';

export interface PaymentHandlerResponse {
    success: boolean;
    order: IOrder;
    providerSessionId?: string;
    checkoutUrl?: string; // For Stripe
    paymentIntentId?: string; // For Stripe
    message?: string;
}

export interface IPaymentService {
    handlePayment(
        order: IOrder,
        payload?: any
    ): Promise<PaymentHandlerResponse>;
}
