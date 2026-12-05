import { createContext, useContext } from 'react';


export interface GuestDetails {
  name: string;
  phone: string;
  email?: string;
  table?: string;
}

interface CustomerContextType {
  guestDetails: GuestDetails | null;
  setGuestDetails: (details: GuestDetails) => void;
  clearGuestDetails: () => void;
  savedAddresses: string[];
  addSavedAddress: (address: string) => void;
  selectedAddress: string | null;
  setSelectedAddress: (address: string | null) => void;
  isAuthDrawerOpen: boolean;
  setAuthDrawerOpen: (open: boolean) => void;
}

export const CustomerContext = createContext<CustomerContextType | undefined>(undefined);

export const useCustomerContext = () => {
  const context = useContext(CustomerContext);
  if (!context) {
    throw new Error('useCustomerContext must be used within a CustomerProvider');
  }
  return context;
};
