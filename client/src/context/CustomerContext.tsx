import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';

interface GuestDetails {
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

const CustomerContext = createContext<CustomerContextType | undefined>(undefined);

export const CustomerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [guestDetails, setGuestDetailsState] = useState<GuestDetails | null>(null);
  const [localAddresses, setLocalAddresses] = useState<string[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
  const [isAuthDrawerOpen, setAuthDrawerOpen] = useState(false);

  // Load guest details and local addresses on mount
  useEffect(() => {
    const storedGuest = localStorage.getItem('guestDetails');
    if (storedGuest) {
      try {
        setGuestDetailsState(JSON.parse(storedGuest));
      } catch (e) {
        console.error(e);
      }
    }

    const storedAddresses = localStorage.getItem('localAddresses');
    if (storedAddresses) {
      try {
        setLocalAddresses(JSON.parse(storedAddresses));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const setGuestDetails = (details: GuestDetails) => {
    setGuestDetailsState(details);
    localStorage.setItem('guestDetails', JSON.stringify(details));
  };

  const clearGuestDetails = () => {
    setGuestDetailsState(null);
    localStorage.removeItem('guestDetails');
  };

  const addSavedAddress = (address: string) => {
    const updated = [...localAddresses, address];
    setLocalAddresses(updated);
    localStorage.setItem('localAddresses', JSON.stringify(updated));
    setSelectedAddress(address);
  };

  // Combine user profile address (if exists) with local storage guest addresses
  const getCombinedAddresses = (): string[] => {
    const list: string[] = [];
    if (user?.address?.street) {
      const userAddr = `${user.address.street}, ${user.address.city || ''}, ${user.address.state || ''} ${user.address.zipCode || ''}`.replace(/,\s*,/g, ',').trim();
      list.push(userAddr);
    }
    return [...list, ...localAddresses];
  };

  return (
    <CustomerContext.Provider
      value={{
        guestDetails,
        setGuestDetails,
        clearGuestDetails,
        savedAddresses: getCombinedAddresses(),
        addSavedAddress,
        selectedAddress,
        setSelectedAddress,
        isAuthDrawerOpen,
        setAuthDrawerOpen
      }}
    >
      {children}
    </CustomerContext.Provider>
  );
};

export const useCustomerContext = () => {
  const context = useContext(CustomerContext);
  if (!context) {
    throw new Error('useCustomerContext must be used within a CustomerProvider');
  }
  return context;
};
