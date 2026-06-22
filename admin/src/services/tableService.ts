import api from '../config/api';
import { ApiResponse, ITable } from '../types';

const TABLE_API = '/tables';

export const tableService = {
  getAllTables: async (branchId?: string): Promise<ITable[]> => {
    const response = await api.get<ApiResponse<ITable[]>>(TABLE_API, {
      params: branchId ? { branchId } : {},
    });
    return response.data.data;
  },

  getTablesWithStatus: async (date: string, branchId?: string): Promise<ITable[]> => {
    const response = await api.get<ApiResponse<ITable[]>>(`${TABLE_API}/status`, {
      params: branchId ? { date, branchId } : { date },
    });
    return response.data.data;
  },

  createTable: async (
    tableData: Omit<ITable, '_id' | 'createdAt' | 'updatedAt'>,
  ): Promise<ApiResponse<ITable>> => {
    const response = await api.post<ApiResponse<ITable>>(TABLE_API, tableData);
    return response.data;
  },

  updateTable: async (
    id: string,
    tableData: Partial<ITable>,
  ): Promise<ApiResponse<ITable>> => {
    const response = await api.patch<ApiResponse<ITable>>(`${TABLE_API}/${id}`, tableData);
    return response.data;
  },

  deleteTable: async (id: string): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`${TABLE_API}/${id}`);
    return response.data;
  },

  seedTables: async (branchId: string): Promise<string> => {
    const response = await api.post(`${TABLE_API}/seed`, { branchId });
    return response.data.message;
  },
};