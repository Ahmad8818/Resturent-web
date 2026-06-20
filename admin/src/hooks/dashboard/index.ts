import { useQuery } from '@tanstack/react-query';
import { orderService } from '../../services/orderService';
import { customerService } from '../../services/customerService';
import { menuService } from '../../services/menuService';
import { useBranch } from '../../context/BranchContext';
import { DashboardStats } from '../../types';

export const DASHBOARD_QUERY_KEY = ['dashboard'];

export const useDashboardStats = () => {
  const { selectedBranchId } = useBranch();
  
  return useQuery<DashboardStats>({
    queryKey: [...DASHBOARD_QUERY_KEY, 'summary', selectedBranchId],
    queryFn: async () => {
      const branchIdParam = selectedBranchId !== 'all' ? selectedBranchId : undefined;
      const [orderStats, usersResponse, menuItems] = await Promise.all([
        orderService.fetchOrderStats({ branchId: branchIdParam }),
        customerService.getAllCustomers({ limit: 1, branchId: branchIdParam }),
        menuService.getAllMenuItems({ branchId: branchIdParam }),
      ]);

      return {
        orderStats,
        userCount: usersResponse.users.filter((u: any) => u.role === 'user').length,
        menuCount: menuItems.length,
        staffCount: usersResponse.users.filter((u: any) => u.role !== 'user' && u.role !== 'admin').length,
      };
    },
    staleTime: 5 * 60 * 1000,
  });
};
