import api from '../config/api';

export interface IMenuItem {
  _id?: string;
  name: string;
  description: string;
  price: number;
  category: any;
  image: string;
  isAvailable?: boolean;
  featured?: boolean;
  spicy?: 'low' | 'medium' | 'high';
  vegetarian?: boolean;
  preparationTime?: number;
  averageRating?: number;
}

const MENU_API = '/menu';

export const menuService = {
  // Get all menu items
  getAllMenuItems: async (params?: any) => {
    const response = await api.get<any>(MENU_API, { params });
    const data = response.data.data;
    return Array.isArray(data) ? data : (data.items || []);
  },

  // Get featured items
  getFeaturedItems: async () => {
    const response = await api.get<any>(`${MENU_API}/featured`);
    return response.data.data;
  },

  // Get single menu item
  getMenuItem: async (id: string) => {
    const response = await api.get<any>(`${MENU_API}/${id}`);
    return response.data.data;
  },

  // Create menu item
  createMenuItem: async (menuData: FormData) => {
    const response = await api.post<any>(MENU_API, menuData);
    return response.data.data;
  },

  // Update menu item
  updateMenuItem: async (id: string, menuData: FormData) => {
    const response = await api.patch<any>(`${MENU_API}/${id}`, menuData);
    return response.data.data;
  },

  // Delete menu item
  deleteMenuItem: async (id: string) => {
    await api.delete(`${MENU_API}/${id}`);
  },
};
