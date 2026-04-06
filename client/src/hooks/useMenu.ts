import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { menuService } from '../services/menu.service';
import { MenuFilters } from '../types/menu';

export const useMenu = (filters: MenuFilters) => {
  return useQuery({
    queryKey: ['menu', filters],
    queryFn: () => menuService.getAllItems(filters),
    placeholderData: keepPreviousData, // Replaces keepPreviousData in v5
    staleTime: 5 * 60 * 1000, // 5 minutes
    // You can optionally disabled query if certain filters are absolutely required
  });
};

export const useMenuItem = (id: string, enabled = true) => {
  return useQuery({
    queryKey: ['menuItem', id],
    queryFn: () => menuService.getItemById(id),
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!id && enabled, // Only run if ID exists and enabled prop is true
  });
};

export const useFeaturedMenu = () => {
    return useQuery({
        queryKey: ['menu', 'featured'],
        queryFn: () => menuService.getFeaturedItems(),
        staleTime: 10 * 60 * 1000, // Featured items don't change often
    });
};

export const useDealsMenu = () => {
    return useQuery({
        queryKey: ['menu', 'deals'],
        queryFn: () => menuService.getDealsItems(),
        staleTime: 10 * 60 * 1000,
    });
};

export const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => menuService.getCategories(),
    staleTime: 30 * 60 * 1000, // Categories are very static
  });
};
