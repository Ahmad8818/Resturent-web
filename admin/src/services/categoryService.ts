import api from '../config/api';

export interface ICategory {
  _id?: string;
  name: string;
  image?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

const CATEGORY_API = '/categories';

export const categoryService = {
  // Get all categories
  getAllCategories: async () => {
    const response = await api.get<any>(CATEGORY_API);
    const data = response.data.data;
    return Array.isArray(data) ? data : (data.categories || []);
  },

  // Get single category
  getCategory: async (id: string) => {
    const response = await api.get<any>(`${CATEGORY_API}/${id}`);
    return response.data.data;
  },

  // Create category
  createCategory: async (categoryData: FormData) => {
    const response = await api.post<any>(CATEGORY_API, categoryData);
    return response.data.data;
  },

  // Update category
  updateCategory: async (id: string, categoryData: FormData) => {
    const response = await api.patch<any>(`${CATEGORY_API}/${id}`, categoryData);
    return response.data.data;
  },

  // Delete category
  deleteCategory: async (id: string) => {
    await api.delete(`${CATEGORY_API}/${id}`);
  },
};
