import { create } from 'zustand';

export type TableCategory = 'couple' | 'friends' | 'family' | 'business';
export type TableStatus = 'available' | 'booked';

export interface Table {
    _id: string;
    tableNumber: number;
    capacity: number;
    type: TableCategory;
    status: TableStatus;
}

export interface ReservationData {
    customerName: string;
    phoneNumber: string;
    numberOfGuests: number;
    specialRequest?: string;
    email: string;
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
    availableTables: Table[];
    isLoading: boolean;
    error: string | null;

    // Actions
    setCategory: (category: TableCategory) => void;
    setTable: (table: Table | null) => void;
    setGuestCount: (count: number) => void;
    setDateTime: (date: string, time: string) => void;
    setPaymentMethod: (method: 'cod' | 'stripe' | 'card') => void;
    setReservationData: (data: ReservationData) => void;
    setReservationFee: (fee: number) => void;
    setAvailableTables: (tables: Table[]) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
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
    availableTables: [],
    isLoading: false,
    error: null,

    setCategory: (selectedCategory) => set({ selectedCategory }),
    setTable: (selectedTable) => set({ selectedTable }),
    setGuestCount: (guestCount) => set({ guestCount }),
    setDateTime: (reservationDate, reservationTime) => set({ reservationDate, reservationTime }),
    setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
    setReservationData: (reservationData) => set({ reservationData }),
    setReservationFee: (reservationFee) => set({ reservationFee }),
    setAvailableTables: (availableTables) => set({ availableTables }),
    setLoading: (isLoading) => set({ isLoading }),
    setError: (error) => set({ error }),
    reset: () => set({
        selectedCategory: 'couple',
        selectedTable: null,
        guestCount: 1,
        reservationDate: '',
        reservationTime: '',
        reservationFee: 5,
        paymentMethod: 'cod',
        reservationData: null,
        availableTables: [],
        isLoading: false,
        error: null
    }),
}));
