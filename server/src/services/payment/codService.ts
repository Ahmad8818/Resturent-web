import { IOrder } from '../../modules/order/order.model';
import { IPaymentService, PaymentHandlerResponse } from './types';

export class CODService implements IPaymentService {
    async handlePayment(
        order: IOrder
    ): Promise<PaymentHandlerResponse> {
        // COD is immediately marked as pending payment

        return {
            success: true,
            order,
            message: 'Order placed with Cash on Delivery.',
        };
    }
}
