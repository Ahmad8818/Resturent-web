import { useQuery } from '@tanstack/react-query';
import { orderService } from '../../services/orderService';
import { customerService } from '../../services/customerService';
import { menuService } from '../../services/menuService';
import { DashboardStats } from '../../types';

export const DASHBOARD_QUERY_KEY = ['dashboard'];

export const useDashboardStats = () => {
  return useQuery<DashboardStats>({
    queryKey: [...DASHBOARD_QUERY_KEY, 'summary'],
    queryFn: async () => {
      const [orderStats, usersResponse, menuItems] = await Promise.all([
        orderService.fetchOrderStats(),
        customerService.getAllCustomers({ limit: 1 }),
        menuService.getAllMenuItems(),
      ]);

      return {
        orderStats,
        userCount: usersResponse.data.total,
        menuCount: menuItems.length,
      };
    },
    staleTime: 5 * 60 * 1000,
  });
};
