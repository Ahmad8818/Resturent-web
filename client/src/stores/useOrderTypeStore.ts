import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type OrderType = 'dinein' | 'takeaway' | 'online' | 'booking' | null;

interface OrderTypeState {
    orderType: OrderType;
    isPopupOpen: boolean;
    setOrderType: (type: OrderType) => void;
    setPopupOpen: (open: boolean) => void;
    clearOrderType: () => void;
}

export const useOrderTypeStore = create<OrderTypeState>()(
    persist(
        (set) => ({
            orderType: null,
            isPopupOpen: false,
            setOrderType: (type) => set({ orderType: type, isPopupOpen: false }),
            setPopupOpen: (open) => set({ isPopupOpen: open }),
            clearOrderType: () => set({ orderType: null }),
        }),
        {
            name: 'order-type-storage', // name of the item in the storage (must be unique)
        }
    )
);
