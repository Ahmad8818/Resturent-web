import { useQuery } from '@tanstack/react-query';
import api from '@/config/api';

/**
 * Hook to fetch all orders for the currently logged in user
 */
export const useOrders = () => {
    return useQuery({
        queryKey: ['orders'],
        queryFn: async () => {
            const response = await api.get('/api/orders/my-orders');
            return response.data;
        },
    });
};

/**
 * Hook to fetch a single order status by id (orderCode or _id depending on backend)
 * Enables smart polling (refetchInterval) to update the status in real-time.
 */
export const useOrderStatePolling = (orderCode: string | undefined, isActive: boolean = true) => {
    return useQuery({
        queryKey: ['orderStatus', orderCode],
        queryFn: async () => {
            if (!orderCode) throw new Error("Order Code is required");
            // Calls the public tracking endpoint (by orderCode)
            const response = await api.get(`/api/orders/${orderCode}/status`);
            return response.data?.data;
        },
        refetchInterval: isActive ? 10000 : false, // Poll every 10 seconds if active
        enabled: !!orderCode && isActive, 
    });
};
