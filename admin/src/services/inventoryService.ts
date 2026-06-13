// import api from '../config/api';
// import { IInventoryItem, ApiResponse } from '../types';

// const INVENTORY_API = '/inventory';

// export const inventoryService = {
//   getInventoryItems: async (): Promise<IInventoryItem[]> => {
//     const response = await api.get<ApiResponse<IInventoryItem[]>>(INVENTORY_API);
//     return response.data.data;
//   },

//   addInventoryItem: async (itemData: Partial<IInventoryItem>): Promise<IInventoryItem> => {
//     const response = await api.post<ApiResponse<IInventoryItem>>(INVENTORY_API, itemData);
//     return response.data.data;
//   },

//   updateInventoryItem: async (id: string, itemData: Partial<IInventoryItem>): Promise<IInventoryItem> => {
//     const response = await api.patch<ApiResponse<IInventoryItem>>(`${INVENTORY_API}/${id}`, itemData);
//     return response.data.data;
//   },

//   deleteInventoryItem: async (id: string): Promise<void> => {
//     await api.delete(`${INVENTORY_API}/${id}`);
//   },

//   restockItem: async (id: string, addedQuantity: number, inputUnit: string): Promise<IInventoryItem> => {
//     const response = await api.patch<ApiResponse<IInventoryItem>>(`${INVENTORY_API}/${id}/restock`, {
//       addedQuantity,
//       inputUnit,
//     });
//     return response.data.data;
//   },

//   getLowStockItems: async (): Promise<IInventoryItem[]> => {
//     const response = await api.get<ApiResponse<IInventoryItem[]>>(`${INVENTORY_API}/low-stock`);
//     return response.data.data;
//   },

//   // note: test code 
// };
// export default inventoryService;


// note: test code 
// import api from '../config/api';
// import { IInventoryItem, ApiResponse } from '../types';

// const INVENTORY_API = '/inventory';

// export const inventoryService = {
//   getInventoryItems: async (): Promise<IInventoryItem[]> => {
//     const response = await api.get<ApiResponse<IInventoryItem[]>>(INVENTORY_API);
//     return response.data.data;
//   },

//   addInventoryItem: async (itemData: Partial<IInventoryItem>): Promise<IInventoryItem> => {
//     const response = await api.post<ApiResponse<IInventoryItem>>(INVENTORY_API, itemData);
//     return response.data.data;
//   },

//   updateInventoryItem: async (id: string, itemData: Partial<IInventoryItem>): Promise<IInventoryItem> => {
//     const response = await api.patch<ApiResponse<IInventoryItem>>(`${INVENTORY_API}/${id}`, itemData);
//     return response.data.data;
//   },

//   deleteInventoryItem: async (id: string): Promise<void> => {
//     await api.delete(`${INVENTORY_API}/${id}`);
//   },

//   // UPDATED: New FIFO Restock Engine API
//   restockItemBatch: async (data: {
//     productId: string;
//     quantity: number;
//     costPrice: number;
//     supplier?: string;
//     invoiceId?: string;
//     inputUnit?: string;
//   }): Promise<IInventoryItem> => {
//     const response = await api.post<ApiResponse<IInventoryItem>>(`${INVENTORY_API}/restock`, data);
//     return response.data.data;
//   },

//   getLowStockItems: async (): Promise<IInventoryItem[]> => {
//     const response = await api.get<ApiResponse<IInventoryItem[]>>(`${INVENTORY_API}/low-stock`);
//     return response.data.data;
//   },

//   // note: test code 
// };
// export default inventoryService;


import api from '../config/api';

export type BatchStatus = 'ACTIVE' | 'DEPLETED' | 'EXPIRED';

export interface IStockBatch {
  _id: string;
  quantity: number;
  remainingQty: number;
  costPrice: number;
  supplier?: string;
  invoiceId?: string;
  expiryDate?: string;
  status: BatchStatus;
  isDeleted?: boolean;
  createdAt: string;
}

export interface IInventoryItem {
  _id: string;
  name: string;
  sku: string;
  unit: 'g' | 'ml' | 'piece' | 'kg' | 'l';
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  minThreshold: number;
  costPerUnit: number;
  branchId: string;
  isActive: boolean;
  lastRestockedAt: string;
  stockBatches: IStockBatch[];
  totalStock?: number;
  createdAt?: string;
  updatedAt?: string;
  expiringBatches?: IStockBatch[];
}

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
  getInventoryItems: async (): Promise<IInventoryItem[]> => {
    const response = await api.get('/inventory');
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
