import api from '../config/api';
import { ApiResponse, ICategory } from '../types';

const CATEGORY_API = '/categories';

export const categoryService = {
  getAllCategories: async (params?: Record<string, string | number | undefined>): Promise<ICategory[]> => {
    const response = await api.get<ApiResponse<{ categories: ICategory[]; total: number }>>(CATEGORY_API, { params });
    const data = response.data.data;
    return Array.isArray(data) ? (data as unknown as ICategory[]) : (data.categories || []);
  },

  // Get single category
  getCategory: async (id: string): Promise<ICategory> => {
    const response = await api.get<ApiResponse<ICategory>>(`${CATEGORY_API}/${id}`);
    return response.data.data;
  },

  // Create category
  createCategory: async (categoryData: FormData): Promise<ApiResponse<ICategory>> => {
    const response = await api.post<ApiResponse<ICategory>>(CATEGORY_API, categoryData);
    return response.data;
  },

  // Update category
  updateCategory: async (id: string, categoryData: FormData): Promise<ApiResponse<ICategory>> => {
    const response = await api.patch<ApiResponse<ICategory>>(`${CATEGORY_API}/${id}`, categoryData);
    return response.data;
  },

  // Delete category
  deleteCategory: async (id: string): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`${CATEGORY_API}/${id}`);
    return response.data;
  },
};
