import { apiClient } from './api';

export interface OrderPayload {
  items: Array<{
    menuItem: string;
    quantity: number;
    price: number;
    name: string;
    image: string;
  }>;
  deliveryAddress?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  };
  paymentMethod: 'card' | 'cash_on_delivery';
}

export interface OrderResponse {
  success: boolean;
  message: string;
  data: any; // Mapped to IOrder in types, we use 'any' loosely here to avoid circular dep or we can strict type it
}

class OrderService {
  async placeOrder(payload: OrderPayload): Promise<OrderResponse> {
    const response = await apiClient.post<OrderResponse>('/orders', payload);
    return response.data;
  }

  async getMyOrders(): Promise<OrderResponse> {
    const response = await apiClient.get<OrderResponse>('/orders/my-orders');
    return response.data;
  }

  async getOrderById(orderId: string): Promise<OrderResponse> {
    const response = await apiClient.get<OrderResponse>(`/orders/${orderId}`);
    return response.data;
  }
}

export const orderService = new OrderService();
