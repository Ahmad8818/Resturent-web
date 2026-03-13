import api from '../config/api';

export interface OrderItem {
  menuItem: string;
  name: string;
  image: string;
  quantity: number;
  price: number;
}

export interface Order {
  _id: string;
  orderCode: string;
  user?: {
    name: string;
    email: string;
  };
  items: OrderItem[];
  deliveryAddress: {
    street: string;
  };
  subTotal: number;
  tax: number;
  deliveryFee: number;
  totalAmount: number;
  paymentStatus: 'pending' | 'completed' | 'failed';
  orderStatus: 'pending' | 'preparing' | 'ready' | 'out_for_delivery' | 'delivered' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

const ORDER_API = '/orders';

export const orderService = {
  // Get all orders (admin only)
  fetchAllOrders: async (params?: any): Promise<Order[]> => {
    const response = await api.get<any>(ORDER_API, { params });
    const data = response.data.data;
    return Array.isArray(data) ? data : (data.orders || []);
  },

  // Get single order
  fetchOrder: async (orderId: string): Promise<Order> => {
    const response = await api.get<any>(`${ORDER_API}/${orderId}`);
    return response.data.data;
  },

  // Update order status (admin only)
  updateOrderStatus: async (orderId: string, newStatus: string): Promise<Order> => {
    const response = await api.patch<any>(`${ORDER_API}/${orderId}/status`, { orderStatus: newStatus });
    return response.data.data;
  },

  // Get order stats
  fetchOrderStats: async () => {
    const response = await api.get<any>(`${ORDER_API}/stats`);
    return response.data.data;
  },
};
