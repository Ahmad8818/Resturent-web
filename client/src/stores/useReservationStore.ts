// import { create } from 'zustand';

// export type TableCategory = 'couple' | 'friends' | 'family' | 'business';
// export type TableStatus = 'available' | 'booked';

// export interface Table {
//     _id: string;
//     tableNumber: number;
//     capacity: number;
//     type: TableCategory;
//     status: TableStatus;
// }

// export interface ReservationData {
//     customerName: string;
//     phoneNumber: string;
//     numberOfGuests: number;
//     groupType: 'custom' | 'family' | 'couple' | 'friends';
//     specialRequest?: string;
//     email: string;
// }

// interface ReservationState {
//     selectedCategory: TableCategory | null;
//     selectedTable: Table | null;
//     guestCount: number;
//     reservationDate: string;
//     reservationTime: string;
//     reservationFee: number;
//     fullTablePrice: number;
//     paymentMethod: 'cod' | 'stripe' | 'card';
//     reservationData: ReservationData | null;
//     availableTables: Table[];
//     isLoading: boolean;
//     error: string | null;

//     // Actions
//     setCategory: (category: TableCategory) => void;
//     setTable: (table: Table | null) => void;
//     setGuestCount: (count: number) => void;
//     setDateTime: (date: string, time: string) => void;
//     setPaymentMethod: (method: 'cod' | 'stripe' | 'card') => void;
//     setReservationData: (data: ReservationData) => void;
//     setReservationFee: (fee: number) => void;
//     setFullTablePrice: (price: number) => void;
//     setAvailableTables: (tables: Table[]) => void;
//     setLoading: (loading: boolean) => void;
//     setError: (error: string | null) => void;
//     reset: () => void;
// }

// export const useReservationStore = create<ReservationState>((set) => ({
//     selectedCategory: 'couple',
//     selectedTable: null,
//     guestCount: 1,
//     reservationDate: '',
//     reservationTime: '',
//     reservationFee: 0,
//     fullTablePrice: 100, // Default full price (Admin should update this)
//     paymentMethod: 'cod',
//     reservationData: null,
//     availableTables: [],
//     isLoading: false,
//     error: null,

//     setCategory: (selectedCategory) => set({ selectedCategory }),
//     setTable: (selectedTable) => set({ selectedTable }),
//     setGuestCount: (guestCount) => set({ guestCount }),
//     setDateTime: (reservationDate, reservationTime) => set({ reservationDate, reservationTime }),
//     setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
//     setReservationData: (reservationData) => set({ reservationData }),
//     setReservationFee: (reservationFee) => set({ reservationFee }),
//     setFullTablePrice: (fullTablePrice) => set({ fullTablePrice, reservationFee: fullTablePrice * 0.05 }),
//     setAvailableTables: (availableTables) => set({ availableTables }),
//     setLoading: (isLoading) => set({ isLoading }),
//     setError: (error) => set({ error }),
//     reset: () => set({
//         selectedCategory: 'couple',
//         selectedTable: null,
//         guestCount: 1,
//         reservationDate: '',
//         reservationTime: '',
//         reservationFee: 5,
//         paymentMethod: 'cod',
//         reservationData: null,
//         availableTables: [],
//         isLoading: false,
//         error: null
//     }),
// }));

// note: test code
import { create } from 'zustand';

export type TableCategory = 'couple' | 'friends' | 'family' | 'business';
// export type TableStatus = 'available' | 'booked';
// note: test code 
export type TableStatus =
  | 'available'
  | 'reserved'
  | 'occupied'
  | 'no_show';
export interface Table {
  _id: string;
  tableNumber: number;
  capacity: number;
  type: TableCategory;
  status?: TableStatus;
}

export interface ReservationData {
  customerName: string;
  phoneNumber: string;
  numberOfGuests: number;
  groupType: 'custom' | 'family' | 'couple' | 'friends';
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
  fullTablePrice: number;
  paymentMethod: 'cod' | 'stripe' | 'card';
  reservationData: ReservationData | null;
  availableTables: Table[];
  isLoading: boolean;
  error: string | null;
  

  setCategory: (category: TableCategory) => void;
  setTable: (table: Table | null) => void;
  setGuestCount: (count: number) => void;
  setDateTime: (date: string, time: string) => void;
  setPaymentMethod: (method: 'cod' | 'stripe' | 'card') => void;
  setReservationData: (data: ReservationData) => void;
  setReservationFee: (fee: number) => void;
  setFullTablePrice: (price: number) => void;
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
  reservationFee: 0,
  fullTablePrice: 100,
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
  setFullTablePrice: (fullTablePrice) => set({ fullTablePrice, reservationFee: fullTablePrice * 0.05 }),
  setAvailableTables: (availableTables) => set({ availableTables }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () => set({
    selectedCategory: 'couple',
    selectedTable: null,
    guestCount: 1,
    reservationDate: '',
    reservationTime: '',
    reservationFee: 0,
    fullTablePrice: 100,
    paymentMethod: 'cod',
    reservationData: null,
    availableTables: [],
    isLoading: false,
    error: null,
  }),
}));