import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem, PricingBreakdown } from '@/types/order';

interface CartStore {
    items: CartItem[];
    addItem: (item: Omit<CartItem, 'quantity'>) => void;
    removeItem: (id: string) => void;
    updateQuantity: (id: string, delta: number) => void;
    clearCart: () => void;
    calculatePricing: () => PricingBreakdown;
    isCartOpen: boolean;
    setIsCartOpen: (isOpen: boolean) => void;
    toggleCart: () => void;
}

const TAX_RATE = 0.15; // 15%
const DELIVERY_FEE = 5.00;

export const useCartStore = create<CartStore>()(
    persist(
        (set, get) => ({
            items: [],

            addItem: (item) => {
                set((state) => {
                    const existing = state.items.find((i) => i.id === item.id);
                    if (existing) {
                        return {
                            items: state.items.map((i) =>
                                i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
                            ),
                        };
                    }
                    return {
                        items: [...state.items, { ...item, quantity: 1 }],
                    };
                });
            },

            removeItem: (id) => {
                set((state) => ({
                    items: state.items.filter((i) => i.id !== id),
                }));
            },

            updateQuantity: (id, delta) => {
                set((state) => ({
                    items: state.items.map((i) =>
                        i.id === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i
                    ),
                }));
            },

            clearCart: () => set({ items: [] }),

            calculatePricing: () => {
                const items = get().items;
                const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
                const tax = subtotal * TAX_RATE;
                const discount = 0; // Logic for coupons can be added here
                const total = subtotal + tax + DELIVERY_FEE - discount;

                console.log('[Pricing] Intermediate Steps:', {
                    subtotal,
                    tax: tax.toFixed(2),
                    delivery: DELIVERY_FEE,
                    discount,
                    grandTotal: total.toFixed(2)
                });

                return {
                    subtotal,
                    tax,
                    deliveryFee: DELIVERY_FEE,
                    discount,
                    total
                };
            },
            isCartOpen: false,
            setIsCartOpen: (isOpen) => set({ isCartOpen: isOpen }),
            toggleCart: () => set((state) => ({ isCartOpen: !state.isCartOpen })),
        }),
        {
            name: 'restaurant-cart-storage',
        }
    )
);
