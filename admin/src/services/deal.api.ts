import api from '../config/api';
import { IDeal, CreateDealInput, UpdateDealInput, DealQueryFilters } from '../types/deal.types';
import { ApiResponse } from '../types';

const DEAL_API = '/deals';

export const dealApiService = {
  getDeals: async (filters?: DealQueryFilters): Promise<{ items: IDeal[]; total: number }> => {
    const response = await api.get<ApiResponse<{ items: IDeal[]; total: number }>>(DEAL_API, {
      params: filters
    });
    return response.data.data;
  },

  getDealById: async (id: string): Promise<IDeal> => {
    const response = await api.get<ApiResponse<IDeal>>(`${DEAL_API}/${id}`);
    return response.data.data;
  },

  createDeal: async (formData: FormData): Promise<IDeal> => {
    const response = await api.post<ApiResponse<IDeal>>(DEAL_API, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data.data;
  },

  updateDeal: async ({ id, data }: { id: string; data: FormData }): Promise<IDeal> => {
    const response = await api.patch<ApiResponse<IDeal>>(`${DEAL_API}/${id}`, data, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data.data;
  },

  deleteDeal: async (id: string): Promise<void> => {
    await api.delete<ApiResponse<null>>(`${DEAL_API}/${id}`);
  },

  updateDealStatus: async ({ id, status }: { id: string; status: 'ACTIVE' | 'INACTIVE' }): Promise<IDeal> => {
    const response = await api.patch<ApiResponse<IDeal>>(`${DEAL_API}/${id}/status`, { status });
    return response.data.data;
  },

  getDealAnalytics: async (id?: string): Promise<any> => {
    const endpoint = id ? `${DEAL_API}/${id}/profit` : `${DEAL_API}/analytics`;
    const response = await api.get<ApiResponse<any>>(endpoint);
    return response.data.data;
  }
};
export default dealApiService;
