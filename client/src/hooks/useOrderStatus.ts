import { useEffect, useState } from 'react';
import { orderService } from '@/services/order.service';
import type { OrderStatus } from '@/types/order';

interface ReceiptState {
    orderCode: string | null;
    status: OrderStatus;
    isPaid: boolean;
    error: string | null;
    isPolling: boolean;
}

function initialState(orderCode: string | null): ReceiptState {
    return { orderCode, status: 'CREATED', isPaid: false, error: null, isPolling: Boolean(orderCode) };
}

export function useOrderStatus(orderCode: string | null) {
    const [state, setState] = useState(() => initialState(orderCode));
    if (state.orderCode !== orderCode) setState(initialState(orderCode));

    useEffect(() => {
        if (!orderCode) return;
        const controller = new AbortController();
        let retry: ReturnType<typeof setTimeout>;
        const deadline = setTimeout(() => {
            controller.abort();
            clearTimeout(retry);
            setState(previous => ({...previous, isPolling: false}));
        }, 60000);

        async function poll(code: string) {
            try {
                const { data } = await orderService.getOrderStatus(code, controller.signal);
                if (controller.signal.aborted) return;
                setState({ orderCode: code, status: data.orderStatus, isPaid: data.isPaid, isPolling: !data.isPaid, error: null });
                if (data.isPaid) {
                    clearTimeout(deadline);
                    return;
                }
            } catch {
                if (controller.signal.aborted) return;
                setState(previous => ({...previous, error: 'Failed to fetch order status'}));
            }
            retry = setTimeout(() => void poll(code), 3000);
        }
        void poll(orderCode);
        return () => {
            controller.abort();
            clearTimeout(deadline);
            clearTimeout(retry);
        };
    }, [orderCode]);
    return state;
}
