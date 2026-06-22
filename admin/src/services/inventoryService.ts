import api from '../config/api';
import { IInventoryItem, IStockBatch } from '../types';

export interface AddInventoryItemInput {
  name: string;
  sku: string;
  unit: 'g' | 'kg' | 'ml' | 'l' | 'piece';
  quantity: number;
  minThreshold: number;
  costPerUnit: number;
}

export interface RestockBatchInput {
  productId: string;
  quantity: number;
  costPrice: number;
  supplier?: string;
  invoiceId?: string;
  expiryDate?: string;
  inputUnit?: 'g' | 'kg' | 'ml' | 'l' | 'piece';
}

export interface ExpiringQuery {
  days?: number;
}

const inventoryService = {
  getInventoryItems: async (params?: Record<string, string | number | undefined>): Promise<IInventoryItem[]> => {
    const response = await api.get('/inventory', { params });
    return response.data.data;
  },

  getLowStockItems: async (): Promise<IInventoryItem[]> => {
    const response = await api.get('/inventory/low-stock');
    return response.data.data;
  },

  getExpiringItems: async (days = 7): Promise<IInventoryItem[]> => {
    const response = await api.get('/inventory/expiring', {
      params: { days },
    });
    return response.data.data;
  },

  addInventoryItem: async (data: AddInventoryItemInput): Promise<IInventoryItem> => {
    const response = await api.post('/inventory', data);
    return response.data.data;
  },

  updateInventoryItem: async (id: string, data: Partial<IInventoryItem>): Promise<IInventoryItem> => {
    const response = await api.patch(`/inventory/${id}`, data);
    return response.data.data;
  },

  deleteInventoryItem: async (id: string): Promise<void> => {
    await api.delete(`/inventory/${id}`);
  },

  restockItem: async (id: string, payload: { addedQuantity: number; inputUnit: string }): Promise<IInventoryItem> => {
    const response = await api.patch(`/inventory/${id}/restock`, payload);
    return response.data.data;
  },

  deductItem: async (id: string, payload: { deductedQuantity: number; inputUnit: string }): Promise<IInventoryItem> => {
    const response = await api.patch(`/inventory/${id}/deduct`, payload);
    return response.data.data;
  },

  restockItemBatch: async (payload: RestockBatchInput): Promise<IInventoryItem> => {
    const response = await api.post('/inventory/restock', payload);
    return response.data.data;
  },

  reportWastage: async (payload: {
    inventoryItemId: string;
    quantity: number;
    reason: string;
    inputUnit?: string;
  }): Promise<IInventoryItem> => {
    const response = await api.post('/inventory/wastage', payload);
    return response.data.data;
  },

  expireBatch: async (batchId: string): Promise<IInventoryItem> => {
    const response = await api.patch(`/inventory/batch/${batchId}/expire`);
    return response.data.data;
  },

  deleteBatch: async (batchId: string): Promise<IInventoryItem> => {
    const response = await api.patch(`/inventory/batch/${batchId}/delete`);
    return response.data.data;
  },
};

export default inventoryService;
