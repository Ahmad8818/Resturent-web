import api from '../config/api';
import { IInventoryItem, ApiResponse } from '../types';

const INVENTORY_API = '/inventory';

export const inventoryService = {
  getInventoryItems: async (): Promise<IInventoryItem[]> => {
    const response = await api.get<ApiResponse<IInventoryItem[]>>(INVENTORY_API);
    return response.data.data;
  },

  addInventoryItem: async (itemData: Partial<IInventoryItem>): Promise<IInventoryItem> => {
    const response = await api.post<ApiResponse<IInventoryItem>>(INVENTORY_API, itemData);
    return response.data.data;
  },

  updateInventoryItem: async (id: string, itemData: Partial<IInventoryItem>): Promise<IInventoryItem> => {
    const response = await api.patch<ApiResponse<IInventoryItem>>(`${INVENTORY_API}/${id}`, itemData);
    return response.data.data;
  },

  deleteInventoryItem: async (id: string): Promise<void> => {
    await api.delete(`${INVENTORY_API}/${id}`);
  },

  restockItem: async (id: string, addedQuantity: number, inputUnit: string): Promise<IInventoryItem> => {
    const response = await api.patch<ApiResponse<IInventoryItem>>(`${INVENTORY_API}/${id}/restock`, {
      addedQuantity,
      inputUnit,
    });
    return response.data.data;
  },

  getLowStockItems: async (): Promise<IInventoryItem[]> => {
    const response = await api.get<ApiResponse<IInventoryItem[]>>(`${INVENTORY_API}/low-stock`);
    return response.data.data;
  },
};
export default inventoryService;
