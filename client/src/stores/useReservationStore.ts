import { create } from 'zustand';

export type TableCategory = 'couple' | 'friends' | 'family';
export type TableStatus = 'available' | 'reserved' | 'occupied';

export interface Table {
    id: number;
    category: TableCategory;
    seats: number;
    status: TableStatus;
}

export interface ReservationData {
    customerName: string;
    phoneNumber: string;
    numberOfGuests: number;
    specialRequest: string;
}

interface ReservationState {
    selectedCategory: TableCategory | null;
    selectedTable: Table | null;
    guestCount: number;
    reservationDate: string;
    reservationTime: string;
    reservationFee: number;
    paymentMethod: 'cod' | 'stripe' | 'card';
    reservationData: ReservationData | null;

    // Actions
    setCategory: (category: TableCategory) => void;
    setTable: (table: Table) => void;
    setGuestCount: (count: number) => void;
    setDateTime: (date: string, time: string) => void;
    setPaymentMethod: (method: 'cod' | 'stripe' | 'card') => void;
    setReservationData: (data: ReservationData) => void;
    setReservationFee: (fee: number) => void;
    reset: () => void;
}

export const useReservationStore = create<ReservationState>((set) => ({
    selectedCategory: 'couple',
    selectedTable: null,
    guestCount: 1,
    reservationDate: '',
    reservationTime: '',
    reservationFee: 5,
    paymentMethod: 'cod',
    reservationData: null,

    setCategory: (selectedCategory) => set({ selectedCategory }),
    setTable: (selectedTable) => set({ selectedTable }),
    setGuestCount: (guestCount) => set({ guestCount }),
    setDateTime: (reservationDate, reservationTime) => set({ reservationDate, reservationTime }),
    setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
    setReservationData: (reservationData) => set({ reservationData }),
    setReservationFee: (reservationFee) => set({ reservationFee }),
    reset: () => set({
        selectedCategory: 'couple',
        selectedTable: null,
        guestCount: 1,
        reservationDate: '',
        reservationTime: '',
        reservationFee: 5,
        paymentMethod: 'cod',
        reservationData: null
    }),
}));
