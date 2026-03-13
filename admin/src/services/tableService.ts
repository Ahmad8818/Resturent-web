import api from '../config/api';

export type TableType = 'couple' | 'friends' | 'family' | 'business';
export type TableStatus = 'available' | 'booked' | 'upcoming';

export interface ITable {
  _id: string;
  tableNumber: number;
  capacity: number;
  type: TableType;
  isActive: boolean;
  status?: TableStatus;
  bookings?: any[];
  createdAt?: string;
  updatedAt?: string;
}

const TABLE_API = '/tables';

export const tableService = {
  // Get all tables
  getAllTables: async (): Promise<ITable[]> => {
    const response = await api.get<any>(TABLE_API);
    return response.data.data;
  },

  // Get tables with status for a specific date
  getTablesWithStatus: async (date: string): Promise<ITable[]> => {
    const response = await api.get<any>(`${TABLE_API}/status`, {
      params: { date }
    });
    return response.data.data;
  },

  // Create table
  createTable: async (tableData: Omit<ITable, '_id' | 'createdAt' | 'updatedAt'>) => {
    const response = await api.post<any>(TABLE_API, tableData);
    return response.data.data;
  },

  // Update table
  updateTable: async (id: string, tableData: Partial<ITable>) => {
    const response = await api.patch<any>(`${TABLE_API}/${id}`, tableData);
    return response.data.data;
  },

  // Delete table
  deleteTable: async (id: string) => {
    await api.delete(`${TABLE_API}/${id}`);
  },

  // Seed tables
  seedTables: async () => {
    const response = await api.post<any>(`${TABLE_API}/seed`);
    return response.data.message;
  }
};
