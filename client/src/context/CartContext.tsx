import React, { createContext, useContext } from 'react';
import { useCartStore } from '@/stores/useCartStore';
import { CartItem, PricingBreakdown } from '@/types/order';

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'>) => Promise<boolean>;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, delta: number) => Promise<boolean>;
  clearCart: () => void;
  calculatePricing: () => PricingBreakdown;
  isCartOpen: boolean;
  setIsCartOpen: (isOpen: boolean) => void;
  toggleCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const store = useCartStore();

  return (
    <CartContext.Provider value={store}>
      {children}
    </CartContext.Provider>
  );
};

export const useCartContext = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCartContext must be used within a CartProvider');
  }
  return context;
};
