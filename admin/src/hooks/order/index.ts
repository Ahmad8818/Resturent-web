import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { orderService } from '../../services/orderService';
import { Order } from '../../types';
import { useAuth } from '../useAuth';
import toast from 'react-hot-toast';

export const ORDER_QUERY_KEY = ['orders'];

export const useOrdersQuery = (params?: Record<string, string | number>) => {
  return useQuery<Order[]>({
    queryKey: [...ORDER_QUERY_KEY, params],
    queryFn: () => orderService.fetchAllOrders(params),
  });
};

/**
 * High-Performance Live Polling Hook
 * Only fetches 'Active' states, and pauses nicely when tab is hidden.
 */
export const useLiveOrders = () => {
  return useQuery<Order[]>({
    queryKey: [...ORDER_QUERY_KEY, 'live'],
    queryFn: () => orderService.fetchAllOrders({ status: 'pending,preparing,ready' }),
    refetchInterval: 10000, 
    refetchIntervalInBackground: false, // Automatically pauses on document visibility hidden
    refetchOnWindowFocus: true,
  });
};

export const useOrderStats = () => {
  return useQuery<any>({
    queryKey: [...ORDER_QUERY_KEY, 'stats'],
    queryFn: () => orderService.fetchOrderStats(),
    staleTime: 5 * 60 * 1000,
  });
};

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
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
