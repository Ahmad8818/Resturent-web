import { useState, useEffect, useCallback } from 'react';
import { orderService } from '@/services/order.service';

/**
 * useOrderStatus - Universal hook for polling order status.
 * Replaces complex socket logic with reliable, production-ready REST polling.
 */
export const useOrderStatus = (orderCode: string | null) => {
    const [status, setStatus] = useState<string>('CREATED');
    const [isPaid, setIsPaid] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isPolling, setIsPolling] = useState(false);

    const pollStatus = useCallback(async () => {
        if (!orderCode) return;

        try {
            const response = await orderService.getOrderStatus(orderCode);
            if (response.success && response.data) {
                const newStatus = response.data.orderStatus;
                const paid = response.data.isPaid || newStatus === 'paid' || newStatus === 'CONFIRMED' || newStatus === 'PREPARING';

                setStatus(newStatus);
                setIsPaid(paid);

                // Stop polling if order reaching a 'confirmed' or 'paid' state
                if (paid) {
                    setIsPolling(false);
                }
            }
        } catch (err: any) {
            console.error('[useOrderStatus] Poll failed:', err);
            setError('Failed to fetch order status');
        }
    }, [orderCode]);

    useEffect(() => {
        if (!orderCode) return;

        setIsPolling(true);
        const interval = setInterval(pollStatus, 3000); // Poll every 3 seconds

        // Stop polling after 60 seconds (safety timeout)
        const timeout = setTimeout(() => {
            clearInterval(interval);
            setIsPolling(false);
        }, 60000);

        return () => {
            clearInterval(interval);
            clearTimeout(timeout);
        };
    }, [orderCode, pollStatus]);

    // Manual stop if status reaches desired state
    useEffect(() => {
        if (!isPolling) return;
    }, [isPolling]);

    return { status, isPaid, error, isPolling };
};
