import { CustomerContext, type GuestDetails } from './CustomerContext';
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';

export const CustomerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [guestDetails, setGuestDetailsState] = useState<GuestDetails | null>(() => {
    if (isAuthenticated) return null;
    try {
      const value = JSON.parse(localStorage.getItem('guestDetails') ?? 'null');
      if (typeof value?.name === 'string' && typeof value.phone === 'string')
        return {name: value.name, phone: value.phone, email: typeof value.email === 'string' ? value.email : undefined, table: typeof value.table === 'string' ? value.table : undefined};
    } catch { /* Discard unreadable guest data. */ }
    return null;
  });
  const [guestAddresses, setGuestAddresses] = useState<string[]>(() => {
    if (isAuthenticated) return [];
    try {
      const value: unknown = JSON.parse(localStorage.getItem('localAddresses') ?? '[]');
      if (Array.isArray(value)) return value.filter((address): address is string => typeof address === 'string');
    } catch { /* Discard unreadable guest addresses. */ }
    return [];
  });
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
  const [isAuthDrawerOpen, setAuthDrawerOpen] = useState(false);

  useEffect(() => {
    if (isAuthenticated) localStorage.removeItem('localAddresses');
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
