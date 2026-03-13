import { create } from 'zustand';

interface LocationState {
    selectedLocation: { lat: number; lng: number } | null;
    address: string;
    distanceKm: number;
    deliveryFee: number;
    isLoadingAddress: boolean;

    // Actions
    setLocation: (lat: number, lng: number) => void;
    setAddress: (address: string) => void;
    setDistanceKm: (distance: number) => void;
    setDeliveryFee: (fee: number) => void;
    setIsLoadingAddress: (loading: boolean) => void;
    reset: () => void;
}

export const useLocationStore = create<LocationState>((set) => ({
    selectedLocation: null,
    address: '',
    distanceKm: 0,
    deliveryFee: 0,
    isLoadingAddress: false,

    setLocation: (lat, lng) => set({ selectedLocation: { lat, lng } }),
    setAddress: (address) => set({ address }),
    setDistanceKm: (distanceKm) => set({ distanceKm }),
    setDeliveryFee: (deliveryFee) => set({ deliveryFee }),
    setIsLoadingAddress: (isLoadingAddress) => set({ isLoadingAddress }),
    reset: () => set({
        selectedLocation: null,
        address: '',
        distanceKm: 0,
        deliveryFee: 0,
        isLoadingAddress: false
    }),
}));
