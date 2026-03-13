import api from '../config/api';

export interface IAddress {
  street?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}

export interface ICustomer {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  address?: IAddress;
  status: 'Active' | 'Inactive' | 'Suspended';
  order_history: string[];
  createdAt: string;
  updatedAt: string;
  role: 'user' | 'admin';
}

export interface ICustomerStats {
  totalOrders?: number;
  totalSpent?: number;
  lastOrderDate?: string;
}

const USER_API = '/users';

export const customerService = {
  // Get all customers
  getAllCustomers: async () => {
    const response = await api.get<any>(USER_API);
    return response.data.data;
  },

  // Get single customer
  getCustomer: async (id: string) => {
    const response = await api.get<any>(`${USER_API}/${id}`);
    return response.data.data;
  },

  // Get customer order history
  getCustomerOrderHistory: async (id: string) => {
    const response = await api.get<any>(`${USER_API}/${id}/orders`);
    return response.data.data;
  },

  // Update customer status
  updateCustomerStatus: async (id: string, status: 'Active' | 'Inactive' | 'Suspended') => {
    const response = await api.patch<any>(`${USER_API}/${id}/status`, { status });
    return response.data.data;
  },

  // Search customers by name/email
  searchCustomers: async (query: string) => {
    const response = await api.get<any>(`${USER_API}/search`, {
      params: { q: query },
    });
    return response.data.data;
  },
};
