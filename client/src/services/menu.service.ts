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

/**
 * Build branch-scoped request config.
 * Passes branchId as a custom header so the backend scopes the results
 * to the customer's selected branch.
 */
const withBranch = (branchId?: string) => ({
  headers: branchId ? { 'x-branch-id': branchId } : {},
});

class MenuService {
  /**
   * Get all menu items — PUBLIC endpoint, no auth required.
   * Optionally scoped to a branch via x-branch-id header.
   */
  async getAllItems(filters: MenuFilters, branchId?: string): Promise<MenuListResponse> {
    const params = new URLSearchParams();

    // Pagination
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));

    // Filtering
    if (filters.category) params.append('category', filters.category);
    if (filters.minPrice !== undefined) params.append('price[gte]', String(filters.minPrice));
    if (filters.maxPrice !== undefined) params.append('price[lte]', String(filters.maxPrice));
    if (filters.search) params.append('search', filters.search);
    if (filters.isVegetarian !== undefined) params.append('isVegetarian', String(filters.isVegetarian));

    // Sorting
    if (filters.sort) params.append('sort', filters.sort);

    // branchId as query param as well (belt-and-suspenders)
    if (branchId) params.append('branchId', branchId);

    const response = await apiClient.get<MenuListResponse>(
      `/public/menu?${params.toString()}`,
      withBranch(branchId),
    );
    return response.data;
  }

  /**
   * Get single menu item by ID — PUBLIC.
   */
  async getItemById(id: string, branchId?: string): Promise<MenuItemResponse> {
    const response = await apiClient.get<MenuItemResponse>(
      `/public/menu/${id}`,
      withBranch(branchId),
    );
    return response.data;
  }

  /**
   * Get featured menu items — PUBLIC.
   */
  async getFeaturedItems(branchId?: string): Promise<MenuListResponse> {
    const response = await apiClient.get<MenuListResponse>(
      '/public/menu/featured',
      withBranch(branchId),
    );
    return response.data;
  }

  /**
   * Get deal items — PUBLIC.
   */
  async getDealsItems(branchId?: string): Promise<MenuListResponse> {
    const response = await apiClient.get<MenuListResponse>(
      '/public/menu/deals',
      withBranch(branchId),
    );
    return response.data;
  }

  /**
   * Get all categories — PUBLIC.
   */
  async getCategories(): Promise<CategoryListResponse> {
    const response = await apiClient.get<CategoryListResponse>('/public/categories');
    return response.data;
  }
}

export const menuService = new MenuService();
