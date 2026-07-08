import api from '@/config/api';

export interface OrderPayload {
  items: Array<{
    menuItemId: string;
    quantity: number;
    isDeal?: boolean;
    dealId?: string;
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
  customerName?: string;
  email?: string;
  phone?: string;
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
   * Place a new order via the PUBLIC customer endpoint.
   * Supports guest checkout — no authentication required.
   * If paymentMethod is STRIPE, backend returns { checkoutUrl }.
   */
  async placeOrder(payload: OrderPayload): Promise<OrderResponse> {
    const response = await api.post<OrderResponse>('/api/public/orders', payload);
    return response.data;
  }

  /**
   * Get authenticated user's order history.
   * Requires auth token — returns empty if not logged in.
   */
  async getMyOrders(): Promise<any> {
    const response = await api.get('/api/orders/my-orders');
    return response.data;
  }

  async getOrderByCode(orderCode: string): Promise<any> {
    const response = await api.get(`/api/orders/${orderCode}`);
    return response.data;
  }

  /**
   * Poll the live status of any order by its code/ID.
   * PUBLIC — guests can track their orders without logging in.
   */
  async getOrderStatus(orderCode: string): Promise<any> {
    const response = await api.get(`/api/public/orders/${orderCode}/status`);
    return response.data;
  }
}

export const orderService = new OrderService();
