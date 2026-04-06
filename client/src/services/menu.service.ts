import { apiClient } from './api';
import { IMenuItem, MenuFilters, ICategory } from '../types/menu';

export interface MenuListResponse {
  success: boolean;
  message: string;
  data: {
    items: IMenuItem[];
    total: number;
    results: number;
  };
}

export interface MenuItemResponse {
  success: boolean;
  message: string;
  data: IMenuItem;
}

export interface CategoryListResponse {
  success: boolean;
  message: string;
  data: {
    categories: ICategory[];
    results: number;
  };
}

class MenuService {
  async getAllItems(filters: MenuFilters): Promise<MenuListResponse> {
    const params = new URLSearchParams();
    
    // Add pagination
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));
    
    // Add filtering
    if (filters.category) params.append('category', filters.category);
    if (filters.minPrice !== undefined) params.append('price[gte]', String(filters.minPrice));
    if (filters.maxPrice !== undefined) params.append('price[lte]', String(filters.maxPrice));
    if (filters.search) params.append('search', filters.search);
    if (filters.isVegetarian !== undefined) params.append('isVegetarian', String(filters.isVegetarian));
    
    // Add sorting
    if (filters.sort) params.append('sort', filters.sort);

    const response = await apiClient.get<MenuListResponse>(`/menu?${params.toString()}`);
    return response.data;
  }

  async getItemById(id: string): Promise<MenuItemResponse> {
    const response = await apiClient.get<MenuItemResponse>(`/menu/${id}`);
    return response.data;
  }

  async getFeaturedItems(): Promise<MenuListResponse> {
    const response = await apiClient.get<MenuListResponse>('/menu/featured');
    return response.data;
  }

  async getDealsItems(): Promise<MenuListResponse> {
    const response = await apiClient.get<MenuListResponse>('/menu/deals');
    return response.data;
  }

  async getCategories(): Promise<CategoryListResponse> {
    const response = await apiClient.get<CategoryListResponse>('/categories');
    return response.data;
  }
}

export const menuService = new MenuService();
