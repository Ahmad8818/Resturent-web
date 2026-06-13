import api from '../config/api';
import { ApiResponse, ITable, TableType, TableStatus } from '../types';

const TABLE_API = '/tables';

export const tableService = {
  // Get all tables
  getAllTables: async (): Promise<ITable[]> => {
    const response = await api.get<ApiResponse<ITable[]>>(TABLE_API);
    return response.data.data;
  },

  // Get tables with status for a specific date
  getTablesWithStatus: async (date: string): Promise<ITable[]> => {
    const response = await api.get<ApiResponse<ITable[]>>(`${TABLE_API}/status`, {
      params: { date }
    });
    return response.data.data;
  },

  // Create table
  createTable: async (tableData: Omit<ITable, '_id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<ITable>> => {
    const response = await api.post<ApiResponse<ITable>>(TABLE_API, tableData);
    return response.data;
  },

  // Update table
  updateTable: async (id: string, tableData: Partial<ITable>): Promise<ApiResponse<ITable>> => {
    const response = await api.patch<ApiResponse<ITable>>(`${TABLE_API}/${id}`, tableData);
    return response.data;
  },

  // Delete table
  deleteTable: async (id: string): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`${TABLE_API}/${id}`);
    return response.data;
  },

  // Seed tables
  // seedTables: async (): Promise<string> => {
  //   const response = await api.post<ApiResponse<null>>(`${TABLE_API}/seed`);
  //   return response.data.message;
  // }
  //note: test code 
  seedTables: async (branchId: string): Promise<string> => {
  const response = await api.post(
    `${TABLE_API}/seed`,
    { branchId }
  );

  return response.data.message;
},
};
