import api from '../config/api';
import { IStockLog, ApiResponse } from '../types';

const STOCK_API = '/stock';

export const stockService = {
  getStockLogs: async (params?: { type?: 'IN' | 'OUT'; source?: string; itemId?: string }): Promise<IStockLog[]> => {
    const response = await api.get<ApiResponse<IStockLog[]>>(`${STOCK_API}/logs`, { params });
    return response.data.data;
  },
  getStockReservations: async (): Promise<any[]> => {
    const response = await api.get<ApiResponse<any[]>>(`${STOCK_API}/reservations`);
    return response.data.data;
  },
};
export default stockService;
