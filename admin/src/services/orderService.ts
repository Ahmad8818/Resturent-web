import api from '../config/api';
import { Order, ApiResponse, OrderStats } from '../types';

const ORDER_API = '/orders';

export const orderService = {
  // Get all orders (admin only)
  fetchAllOrders: async (params?: Record<string, string | number | undefined>): Promise<Order[]> => {
    const response = await api.get<ApiResponse<{ orders: Order[]; total: number }>>(ORDER_API, { params });
    const data = response.data.data;
    return Array.isArray(data) ? (data as unknown as Order[]) : (data.orders || []);
  },

  // Get single order
  fetchOrder: async (orderId: string): Promise<Order> => {
    const response = await api.get<ApiResponse<Order>>(`${ORDER_API}/${orderId}`);
    return response.data.data;
  },

  // Update order status (admin/manager)
  updateOrderStatus: async (orderId: string, newStatus: string): Promise<ApiResponse<Order>> => {
    const response = await api.patch<ApiResponse<Order>>(`${ORDER_API}/${orderId}/status`, { orderStatus: newStatus });
    return response.data;
  },

  // Get order stats
  fetchOrderStats: async (params?: Record<string, string | number | undefined >): Promise<OrderStats> => {
    const response = await api.get<ApiResponse<OrderStats>>(`${ORDER_API}/stats`, { params });
    return response.data.data;
  },

  // Chef Assignment
  assignChef: async (orderId: string, chefId?: string): Promise<ApiResponse<Order>> => {
    const response = await api.post<ApiResponse<Order>>(`${ORDER_API}/${orderId}/assign-chef`, { chefId });
    return response.data;
  },

  // Kitchen Actions
  acceptOrder: async (orderId: string): Promise<ApiResponse<Order>> => {
    const response = await api.patch<ApiResponse<Order>>(`${ORDER_API}/${orderId}/accept`);
    return response.data;
  },

  startPreparing: async (orderId: string): Promise<ApiResponse<Order>> => {
    const response = await api.patch<ApiResponse<Order>>(`${ORDER_API}/${orderId}/start-preparing`);
    return response.data;
  },

  markReady: async (orderId: string): Promise<ApiResponse<Order>> => {
    const response = await api.patch<ApiResponse<Order>>(`${ORDER_API}/${orderId}/mark-ready`);
    return response.data;
  },

  rejectOrder: async (orderId: string): Promise<ApiResponse<Order>> => {
    const response = await api.patch<ApiResponse<Order>>(`${ORDER_API}/${orderId}/reject`);
    return response.data;
  },

  serveOrder: async (orderId: string): Promise<ApiResponse<Order>> => {
    const response = await api.patch<ApiResponse<Order>>(`${ORDER_API}/${orderId}/serve`);
    return response.data;
  },

  // Toggle chef on-duty / off-duty status
  toggleDuty: async (): Promise<ApiResponse<{ onDuty: boolean }>> => {
    const response = await api.patch<ApiResponse<{ onDuty: boolean }>>('/auth/toggle-duty');
    return response.data;
  },
};

