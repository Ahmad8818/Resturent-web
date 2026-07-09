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
  const { user, isAuthenticated } = useAuth();
  const [guestDetails, setGuestDetailsState] = useState<GuestDetails | null>(null);
  const [guestAddresses, setGuestAddresses] = useState<string[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
  const [isAuthDrawerOpen, setAuthDrawerOpen] = useState(false);

  // Load guest details on mount (only used for unauthenticated sessions)
  useEffect(() => {
    const storedGuest = localStorage.getItem('guestDetails');
    if (storedGuest) {
      try {
        setGuestDetailsState(JSON.parse(storedGuest));
      } catch (e) {
        console.error(e);
      }
    }

    // Guest addresses are only loaded when NOT authenticated
    if (!isAuthenticated) {
      const storedAddresses = localStorage.getItem('localAddresses');
      if (storedAddresses) {
        try {
          setGuestAddresses(JSON.parse(storedAddresses));
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // When user logs in: purge stale localStorage guest addresses so they never
  // show up inside an authenticated session.
  useEffect(() => {
    if (isAuthenticated) {
      localStorage.removeItem('localAddresses');
      setGuestAddresses([]);
      setSelectedAddress(null);
    }
  }, [isAuthenticated]);

  const setGuestDetails = (details: GuestDetails) => {
    setGuestDetailsState(details);
    localStorage.setItem('guestDetails', JSON.stringify(details));
  };

  const clearGuestDetails = () => {
    setGuestDetailsState(null);
    localStorage.removeItem('guestDetails');
  };

  /**
   * Adds an address.
   * - Authenticated users: the actual DB save is done via `updateProfile` in
   *   AddressSelector; here we just mark it as selected so the UI updates
   *   immediately (the `user` object from AuthContext will carry the truth).
   * - Guest users: persist to localStorage for the session.
   */
  const addSavedAddress = (address: string) => {
    if (isAuthenticated) {
      setSelectedAddress(address);
    } else {
      const updated = [...guestAddresses, address];
      setGuestAddresses(updated);
      localStorage.setItem('localAddresses', JSON.stringify(updated));
      setSelectedAddress(address);
    }
  };

  /**
   * Returns the address list:
   * - Authenticated → ONLY the address stored in the user's profile (backend is
   *   source of truth). No stale localStorage data is ever mixed in.
   * - Guest → local session addresses only.
   */
  const getAddresses = (): string[] => {
    if (isAuthenticated) {
      if (user?.address?.street) {
        const parts = [
          user.address.street,
          user.address.city,
          user.address.state,
          user.address.zipCode,
        ].filter(Boolean);
        return [parts.join(', ')];
      }
      // Authenticated but no address saved yet → return empty so the
      // AddressSelector shows the "Add New" form automatically.
      return [];
    }
    // Guest: session-only addresses
    return guestAddresses;
  };

  return (
    <CustomerContext.Provider
      value={{
        guestDetails,
        setGuestDetails,
        clearGuestDetails,
        savedAddresses: getAddresses(),
        addSavedAddress,
        selectedAddress,
        setSelectedAddress,
        isAuthDrawerOpen,
        setAuthDrawerOpen,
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
