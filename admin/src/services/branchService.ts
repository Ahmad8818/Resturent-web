import api from '../config/api';
import { IBranch, CreateBranchInput, UpdateBranchInput, BranchResponse, BranchesResponse } from '../types/branch';

export const branchService = {
  getDirectory: async (signal: AbortSignal) => {
    const { data } = await api.get<BranchesResponse & { scope: { restaurantId: string; canSelectAll: boolean; selectedBranchId?: string } }>('/branches', { signal });
    return data;
  },


getAllBranches: async (): Promise<IBranch[]> => {

 const { data } = await api.get<BranchesResponse>(
   '/branches'
 );

 return data.data || [];

},

  // Get single branch by ID
  getBranchById: async (id: string) => {
    const { data } = await api.get<BranchResponse>(`/branches/${id}`);
    return data.data;
  },

  // Create new branch
  createBranch: async (input: CreateBranchInput | FormData) => {
    const { data } = await api.post<BranchResponse>('/branches', input);
    return data.data;
  },

  // Update branch
  updateBranch: async (id: string, input: UpdateBranchInput | FormData) => {
    const { data } = await api.patch<BranchResponse>(`/branches/${id}`, input);
    return data.data;
  },

  // Delete branch
  deleteBranch: async (id: string) => {
    const { data } = await api.delete<BranchResponse>(`/branches/${id}`);
    return data.data;
  },
};
