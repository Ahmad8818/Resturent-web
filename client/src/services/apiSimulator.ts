import { OrderPayload } from '@/types/order';
import { v4 as uuidv4 } from 'uuid';

/**
 * Simulates a server API call with delay and detailed console logging.
 */
export const simulateApi = async <T>(endpoint: string, payload: any): Promise<T> => {
    const delay = 1500;

    console.log(`[API Request] POST ${endpoint}`);
    console.log('  Payload:', JSON.stringify(payload, null, 2));

    return new Promise((resolve) => {
        setTimeout(() => {
            const response = {
                success: true,
                message: 'Request processed successfully',
                timestamp: new Date().toISOString(),
                data: payload
            } as unknown as T;

            console.log(`[API Response] 200 OK from ${endpoint}`);
            console.log('  Response:', JSON.stringify(response, null, 2));
            resolve(response);
        }, delay);
    });
};

/**
 * Builds a production-ready order payload.
 */
export const buildOrderPayload = (params: Omit<OrderPayload, 'orderId' | 'timestamp' | 'status'>): OrderPayload => {
    const payload: OrderPayload = {
        ...params,
        orderId: uuidv4(),
        timestamp: new Date().toISOString(),
        status: 'pending'
    };

    console.log('[OrderPayload] Composition complete:', payload.orderId);
    return payload;
};
