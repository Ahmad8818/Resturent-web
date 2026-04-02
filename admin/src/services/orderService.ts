import api from '../config/api';
import { Order, ApiResponse, OrderStats } from '../types';

const ORDER_API = '/orders';

export const orderService = {
  // Get all orders (admin only)
  fetchAllOrders: async (params?: Record<string, string | number>): Promise<Order[]> => {
    const response = await api.get<ApiResponse<{ orders: Order[]; total: number }>>(ORDER_API, { params });
    const data = response.data.data;
    return Array.isArray(data) ? (data as unknown as Order[]) : (data.orders || []);
  },

  // Get single order
  fetchOrder: async (orderId: string): Promise<Order> => {
    const response = await api.get<ApiResponse<Order>>(`${ORDER_API}/${orderId}`);
    return response.data.data;
  },

  // Update order status (admin only)
  updateOrderStatus: async (orderId: string, newStatus: string): Promise<ApiResponse<Order>> => {
    const response = await api.patch<ApiResponse<Order>>(`${ORDER_API}/${orderId}/status`, { orderStatus: newStatus });
    return response.data;
  },

  // Get order stats
  fetchOrderStats: async (): Promise<OrderStats> => {
    const response = await api.get<ApiResponse<OrderStats>>(`${ORDER_API}/stats`);
    return response.data.data;
  },
};
