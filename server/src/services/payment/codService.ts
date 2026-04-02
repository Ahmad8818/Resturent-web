import { ClientSession } from 'mongoose';
import { IOrder } from '../../models/Order';
import { IPaymentService, PaymentHandlerResponse } from './types';

export class CODService implements IPaymentService {
    async handlePayment(
        order: IOrder,
        session: ClientSession
    ): Promise<PaymentHandlerResponse> {
        // COD is immediately marked as pending payment
        // No external API needed. Order is already created via OrderService transaction.
        
        order.paymentStatus = 'pending';
        order.isPaid = false;
        await order.save({ session });

        return {
            success: true,
            order,
            message: 'Order placed with Cash on Delivery.',
        };
    }
}
