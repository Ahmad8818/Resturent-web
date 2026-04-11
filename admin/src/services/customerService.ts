import api from '../config/api';
import { ApiResponse, UserData as ICustomer, IAddress } from '../types';

export interface ICustomerStats {
  totalOrders?: number;
  totalSpent?: number;
  lastOrderDate?: string;
}

const USER_API = '/users';

export const customerService = {
  // Get all users
  getAllCustomers: async (params?: Record<string, string | number>): Promise<ApiResponse<{ users: ICustomer[]; total: number }>> => {
    const response = await api.get<ApiResponse<{ users: ICustomer[]; total: number }>>(USER_API, { params });
    return response.data;
  },

  // Get single user
  getCustomer: async (id: string): Promise<ICustomer> => {
    const response = await api.get<ApiResponse<ICustomer>>(`${USER_API}/${id}`);
    return response.data.data;
  },

  // Update user status
  updateCustomerStatus: async (id: string, status: 'Active' | 'Inactive' | 'Suspended'): Promise<ApiResponse<ICustomer>> => {
    const response = await api.patch<ApiResponse<ICustomer>>(`${USER_API}/${id}/status`, { status });
    return response.data;
  },

  // Update user role
  updateUserRole: async (id: string, role: 'user' | 'admin'): Promise<ApiResponse<ICustomer>> => {
    const response = await api.patch<ApiResponse<ICustomer>>(`${USER_API}/${id}/role`, { role });
    return response.data;
  },

  // Delete user
  deleteUser: async (id: string): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`${USER_API}/${id}`);
    return response.data;
  },

  // Search users
  searchCustomers: async (query: string): Promise<ICustomer[]> => {
    const response = await api.get<ApiResponse<ICustomer[]>>(`${USER_API}/search`, {
      params: { q: query },
    });
    return response.data.data;
  },

  // Create staff member
  createStaff: async (staffData: any): Promise<ApiResponse<ICustomer>> => {
    const response = await api.post<ApiResponse<ICustomer>>(`${USER_API}/staff`, staffData);
    return response.data;
  },
};
