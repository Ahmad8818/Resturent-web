import { createContext, useContext } from 'react';
import type { CartItem, PricingBreakdown } from '@/types/order';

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

export const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCartContext = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCartContext must be used within a CartProvider');
  }
  return context;
};
