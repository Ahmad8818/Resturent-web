import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { orderService } from '../../services/orderService';
import { Order } from '../../types';
import { useAuth } from '../useAuth';
import { useBranch } from '../../context/BranchContext';
import toast from 'react-hot-toast';

export const ORDER_QUERY_KEY = ['orders'];

export const useOrdersQuery = (params?: Record<string, string | number>) => {
  const { selectedBranchId } = useBranch();
  return useQuery<Order[]>({
    queryKey: [...ORDER_QUERY_KEY, params, selectedBranchId],
    queryFn: () => orderService.fetchAllOrders({ ...params, branchId: selectedBranchId !== 'all' ? selectedBranchId : undefined }),
  });
};

/**
 * High-Performance Live Polling Hook
 * Only fetches 'Active' states, and pauses nicely when tab is hidden.
 * Now includes branch context in query key for proper cache invalidation.
 */
// export const useLiveOrders = () => {
//   const { selectedBranchId } = useBranch();
  
//   return useQuery<Order[]>({
//     queryKey: [...ORDER_QUERY_KEY, 'live', selectedBranchId],
//     queryFn: () => orderService.fetchAllOrders({ status: 'pending,preparing,ready', branchId: selectedBranchId !== 'all' ? selectedBranchId : undefined }),
//     refetchInterval: 10000,
//     refetchIntervalInBackground: false,
//     refetchOnWindowFocus: true,
//     refetchOnMount: 'always',   // Always refetch when component mounts — prevents stale chef onDuty status
//     staleTime: 0,               // Treat cached data as immediately stale
//   });
// };

export const useLiveOrders = () => {
  const { selectedBranchId } = useBranch();

  return useQuery<Order[]>({
    queryKey: [...ORDER_QUERY_KEY, 'live', selectedBranchId],

    queryFn: () =>
      orderService.fetchAllOrders({
        status: 'pending,preparing,ready',
        branchId: selectedBranchId !== 'all'
          ? selectedBranchId
          : undefined,
      }),

    // refresh every 20 seconds
    refetchInterval: 20000,

    // stop polling when tab is hidden
    refetchIntervalInBackground: false,

    // don't hammer API when switching tabs
    refetchOnWindowFocus: false,

    // only fetch when no cache
    refetchOnMount: false,

    staleTime: 10000,
  });
};

export const useOrderStats = () => {
  const { selectedBranchId } = useBranch();
  
  return useQuery<any>({
    queryKey: [...ORDER_QUERY_KEY, 'stats', selectedBranchId],
    queryFn: () => orderService.fetchOrderStats({ branchId: selectedBranchId !== 'all' ? selectedBranchId : undefined }),
    staleTime: 5 * 60 * 1000,
  });
};

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await orderService.updateOrderStatus(id, status);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEY });
      toast.success(`Order #${data.orderCode} status updated`);
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to update order status';
      toast.error(message);
    },
  });
};

export const useAssignChef = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, chefId }: { orderId: string; chefId?: string }) =>
      orderService.assignChef(orderId, chefId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEY });
      toast.success(data.message || 'Chef assigned successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Assignment failed');
    }
  });
};

export const useAcceptOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => orderService.acceptOrder(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEY });
      toast.success('Order accepted');
    },
    onError: (error: any) => toast.error(error.response?.data?.message || 'Failed to accept')
  });
};

export const useStartPreparing = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => orderService.startPreparing(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEY });
      toast.success('Preparation started');
    },
    onError: (error: any) => toast.error(error.response?.data?.message || 'Failed to start')
  });
};

export const useMarkReady = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => orderService.markReady(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEY });
      toast.success('Order is ready!');
    },
    onError: (error: any) => toast.error(error.response?.data?.message || 'Failed to mark ready')
  });
};

export const useRejectOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => orderService.rejectOrder(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEY });
      toast('Order rejected', { icon: '⚠️' });
    },
    onError: (error: any) => toast.error(error.response?.data?.message || 'Failed to reject')
  });
};

export const useServeOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => orderService.serveOrder(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEY });
      toast.success('Order served! Enjoy your meal.');
    },
    onError: (error: any) => toast.error(error.response?.data?.message || 'Serving failed')
  });
};

export const useToggleDuty = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => orderService.toggleDuty(),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      toast.success(data.message || (data.data.onDuty ? '🟢 You are now On Duty' : '🔴 You are now Off Duty'));
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to toggle duty status');
    }
  });
};
