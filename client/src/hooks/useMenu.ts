import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { menuService } from '../services/menu.service';
import type { MenuFilters } from '../types/menu';
import { useBranch } from './useBranch';

type MenuListResponse = Awaited<ReturnType<typeof menuService.getAllItems>>;

/**
 * useMenu — fetches paginated/filtered menu items scoped to the selected branch.
 * Automatically passes the selected branch ID to the public menu API.
 */
export const useMenu = (filters: MenuFilters) => {
  const { selectedBranch } = useBranch();
  const branchId = selectedBranch?._id;
  const restaurantId = selectedBranch?.restaurantId;

  return useQuery({
    queryKey: ['menu', filters, branchId, restaurantId],
    queryFn: () => menuService.getAllItems(filters, branchId, restaurantId),
    staleTime: 30 * 1000,
    refetchInterval: 30 * 1000,
  });
};

/**
 * useMenuInfinite — loads menu pages with infinite scrolling support.
 */

export const useMenuInfinite = (filters: Omit<MenuFilters, 'page'>) => {
  const { selectedBranch } = useBranch();
  const branchId = selectedBranch?._id;
  const restaurantId = selectedBranch?.restaurantId;

  return useInfiniteQuery<MenuListResponse, Error>({
    queryKey: ['menu', 'infinite', filters, branchId, restaurantId],
    queryFn: ({ pageParam = 1 }) =>
      menuService.getAllItems({ ...filters, page: pageParam as number }, branchId, restaurantId),
    getNextPageParam: (lastPage, pages) => {
      const loaded = pages.reduce((sum, page) => sum + (page.data.items?.length || 0), 0);
      if (!lastPage.data.items?.length) return undefined;
      if (loaded >= lastPage.data.total) return undefined;
      return pages.length + 1;
    },
    initialPageParam: 1,
    staleTime: 30 * 1000,
    refetchInterval: 30 * 1000,
  });
};

/**
 * useMenuItem — fetches a single menu item by ID, scoped to the selected branch.
 */
export const useMenuItem = (id: string, enabled = true) => {
  const { selectedBranch } = useBranch();
  const branchId = selectedBranch?._id;
  const restaurantId = selectedBranch?.restaurantId;

  return useQuery({
    queryKey: ['menuItem', id, branchId, restaurantId],
    queryFn: () => menuService.getItemById(id, branchId, restaurantId),
    staleTime: 30 * 1000,
    refetchInterval: 30 * 1000,
    enabled: !!id && enabled,
  });
};

/**
 * useFeaturedMenu — fetches featured items, scoped to the selected branch.
 */
export const useFeaturedMenu = () => {
  const { selectedBranch } = useBranch();
  const branchId = selectedBranch?._id;
  const restaurantId = selectedBranch?.restaurantId;

  return useQuery({
    queryKey: ['menu', 'featured', branchId, restaurantId],
    queryFn: () => menuService.getFeaturedItems(branchId, restaurantId),
    staleTime: 30 * 1000,
    refetchInterval: 30 * 1000,
  });
};

/**
 * useDealsMenu — fetches deal items, scoped to the selected branch.
 */
export const useDealsMenu = () => {
  const { selectedBranch } = useBranch();
  const branchId = selectedBranch?._id;
  const restaurantId = selectedBranch?.restaurantId;

  return useQuery({
    queryKey: ['menu', 'deals', branchId, restaurantId],
    queryFn: () => menuService.getDealsItems(branchId, restaurantId),
    staleTime: 30 * 1000,
    refetchInterval: 30 * 1000,
  });
};

/**
 * useCategories — fetches all product categories (branch-independent).
 */
export const useCategories = () => {
  const { selectedBranch } = useBranch();
  const branchId = selectedBranch?._id;

  return useQuery({
    queryKey: ['categories', branchId],
    queryFn: () => menuService.getCategories(branchId),
    staleTime: 30 * 60 * 1000,
  });
};
