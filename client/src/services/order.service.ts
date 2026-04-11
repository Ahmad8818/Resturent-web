import api from '@/config/api';

export interface OrderPayload {
  items: Array<{
    menuItemId: string;
    quantity: number;
  }>;
  deliveryAddress?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  };
  paymentMethod: 'STRIPE' | 'COD' | 'BANK';
  orderType: 'online' | 'dinein' | 'takeaway';
  orderCode: string;
  branchId: string;
  tableNumber?: string;
  specialInstructions?: string;
  customerInfo?: {
    name: string;
    email: string;
    phone: string;
  };
}

export interface OrderResponse {
  success: boolean;
  message: string;
  data: {
    checkoutUrl?: string; // Present for Stripe
    order?: any;
    [key: string]: any;
  };
}

class OrderService {
  /**
   * Universal endpoint to place an order.
   * If paymentMethod is STRIPE, backend returns { checkoutUrl }.
   */
  async placeOrder(payload: OrderPayload): Promise<OrderResponse> {
    const response = await api.post<OrderResponse>('/api/orders', payload);
    return response.data;
  }

  async getMyOrders(): Promise<any> {
    const response = await api.get('/api/orders/my-orders');
    return response.data;
  }

  async getOrderStatus(orderCode: string): Promise<any> {
    const response = await api.get(`/api/orders/${orderCode}/status`);
    return response.data;
  }
}

export const orderService = new OrderService();
