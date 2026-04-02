import api from '../config/api';
import { ApiResponse, IChef } from '../types';

export interface ISignatureDish {
  name: string;
  description: string;
}

export interface ISocialLinks {
  instagram?: string;
  linkedin?: string;
  twitter?: string;
}

const CHEF_API = '/chefs';

export const chefService = {
  // Get all chefs
  getAllChefs: async (): Promise<IChef[]> => {
    const response = await api.get<ApiResponse<{ chefs: IChef[]; total: number }>>(CHEF_API);
    return response.data.data.chefs || [];
  },

  // Get single chef
  getChef: async (id: string): Promise<IChef> => {
    const response = await api.get<ApiResponse<IChef>>(`${CHEF_API}/${id}`);
    return response.data.data;
  },

  // Create chef
  createChef: async (chefData: FormData): Promise<ApiResponse<IChef>> => {
    const response = await api.post<ApiResponse<IChef>>(CHEF_API, chefData);
    return response.data;
  },

  // Update chef
  updateChef: async (id: string, chefData: FormData): Promise<ApiResponse<IChef>> => {
    const response = await api.patch<ApiResponse<IChef>>(`${CHEF_API}/${id}`, chefData);
    return response.data;
  },

  // Delete chef
  deleteChef: async (id: string): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`${CHEF_API}/${id}`);
    return response.data;
  },
};
