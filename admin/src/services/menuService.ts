import api from '../config/api';
import { IMenuItem, ApiResponse } from '../types';

const MENU_API = '/menu';

export const menuService = {
  // getAllMenuItems: async (params?: Record<string, string | number | undefined>): Promise<IMenuItem[]> => {
  //   const response = await api.get<ApiResponse<{ items: IMenuItem[]; total: number }>>(MENU_API, { params });
  //   const data = response.data.data;
  //   return Array.isArray(data) ? (data as unknown as IMenuItem[]) : (data.items || []);
  // },

getAllMenuItems: async(
params?:Record<string,string | undefined>
):Promise<IMenuItem[]>=>{


const response =
await api.get(
MENU_API,
{
params
}
);


return response.data.data.items || [];

},



  // Get featured items
  getFeaturedItems: async (): Promise<IMenuItem[]> => {
    const response = await api.get<ApiResponse<{ items: IMenuItem[] }>>(`${MENU_API}/featured`);
    return response.data.data.items;
  },

  // Get single menu item
  getMenuItem: async (id: string): Promise<IMenuItem> => {
    const response = await api.get<ApiResponse<IMenuItem>>(`${MENU_API}/${id}`);
    return response.data.data;
  },

  // Create menu item
  createMenuItem: async (menuData: FormData): Promise<ApiResponse<IMenuItem>> => {
    const response = await api.post<ApiResponse<IMenuItem>>(MENU_API, menuData);
    return response.data;
  },

  // Update menu item
  updateMenuItem: async ({ id, data }: { id: string; data: FormData | Partial<IMenuItem> }): Promise<ApiResponse<IMenuItem>> => {
    const response = await api.patch<ApiResponse<IMenuItem>>(`${MENU_API}/${id}`, data);
    return response.data;
  },

  // Delete menu item
  deleteMenuItem: async (id: string): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`${MENU_API}/${id}`);
    return response.data;
  },
};
