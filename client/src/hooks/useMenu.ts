import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { menuService } from '../services/menu.service';
import { MenuFilters } from '../types/menu';
import { useBranch } from './useBranch';

/**
 * useMenu — fetches paginated/filtered menu items scoped to the selected branch.
 * Automatically passes the selected branch ID to the public menu API.
 */
export const useMenu = (filters: MenuFilters) => {
  const { selectedBranch } = useBranch();
  const branchId = selectedBranch?._id;

  return useQuery({
    queryKey: ['menu', filters, branchId],
    queryFn: () => menuService.getAllItems(filters, branchId),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  });
};

/**
 * useMenuItem — fetches a single menu item by ID, scoped to the selected branch.
 */
export const useMenuItem = (id: string, enabled = true) => {
  const { selectedBranch } = useBranch();
  const branchId = selectedBranch?._id;

  return useQuery({
    queryKey: ['menuItem', id, branchId],
    queryFn: () => menuService.getItemById(id, branchId),
    staleTime: 5 * 60 * 1000,
    enabled: !!id && enabled,
  });
};

/**
 * useFeaturedMenu — fetches featured items, scoped to the selected branch.
 */
export const useFeaturedMenu = () => {
  const { selectedBranch } = useBranch();
  const branchId = selectedBranch?._id;

  return useQuery({
    queryKey: ['menu', 'featured', branchId],
    queryFn: () => menuService.getFeaturedItems(branchId),
    staleTime: 10 * 60 * 1000,
  });
};

/**
 * useDealsMenu — fetches deal items, scoped to the selected branch.
 */
export const useDealsMenu = () => {
  const { selectedBranch } = useBranch();
  const branchId = selectedBranch?._id;

  return useQuery({
    queryKey: ['menu', 'deals', branchId],
    queryFn: () => menuService.getDealsItems(branchId),
    staleTime: 10 * 60 * 1000,
  });
};

/**
 * useCategories — fetches all product categories (branch-independent).
 */
export const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => menuService.getCategories(),
    staleTime: 30 * 60 * 1000,
  });
};
