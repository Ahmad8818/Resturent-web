import { CartContext } from './CartContext';
import React from 'react';
import { useCartStore } from '@/stores/useCartStore';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const store = useCartStore();

  return (
    <CartContext.Provider value={store}>
      {children}
    </CartContext.Provider>
  );
};
