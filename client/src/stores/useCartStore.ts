import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem, PricingBreakdown } from '@/types/order';
import { useOrderTypeStore } from './useOrderTypeStore';
import toast from 'react-hot-toast';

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
const ONLINE_DELIVERY_FEE = 300.00; // Flat ₨300 delivery fee for online orders

export const useCartStore = create<CartStore>()(
    persist(
        (set, get) => ({
            items: [],

            addItem: (item) => {
                set((state) => {
                    // Normalize ID to ensure consistent matching
                    const normalizedId = String(item.id).trim();
                    const existing = state.items.find((i) => String(i.id).trim() === normalizedId);
                    
                    console.log('[CartStore] Adding Item:', { 
                        name: item.name, 
                        id: item.id,
                        normalizedId,
                        existingItem: existing ? `Yes (qty: ${existing.quantity})` : 'No'
                    });

                    if (existing) {
                        const max = item.maxAvailable ?? existing.maxAvailable;
                        if (max !== undefined && existing.quantity >= max) {
                            toast.error(`Only ${max} units of ${item.name} are available.`);
                            return { items: state.items };
                        }
                        const updated = state.items.map((i) =>
                            String(i.id).trim() === normalizedId 
                                ? { ...i, quantity: i.quantity + 1 } 
                                : i
                        );
                        console.log('[CartStore] Updated existing item quantity to:', existing.quantity + 1);
                        return { items: updated };
                    }
                    const max = item.maxAvailable;
                    if (max !== undefined && max <= 0) {
                        toast.error(`${item.name} is currently out of stock.`);
                        return { items: state.items };
                    }
                    const newState = [...state.items, { ...item, quantity: 1 }];
                    console.log('[CartStore] Added new item with quantity 1');
                    return { items: newState };
                });
            },

            removeItem: (id) => {
                set((state) => {
                    const normalizedId = String(id).trim();
                    console.log('[CartStore] Removing item:', { id, normalizedId });
                    return {
                        items: state.items.filter((i) => String(i.id).trim() !== normalizedId),
                    };
                });
            },

            updateQuantity: (id, delta) => {
                set((state) => {
                    const normalizedId = String(id).trim();
                    const item = state.items.find((i) => String(i.id).trim() === normalizedId);
                    if (!item) return { items: state.items };

                    const newQty = item.quantity + delta;
                    if (newQty < 1) return { items: state.items };

                    if (delta > 0 && item.maxAvailable !== undefined && newQty > item.maxAvailable) {
                        toast.error(`Only ${item.maxAvailable} units of ${item.name} are available.`);
                        return { items: state.items };
                    }

                    const updated = state.items.map((i) => {
                        if (String(i.id).trim() === normalizedId) {
                            console.log('[CartStore] Updated quantity:', { 
                                itemName: i.name,
                                id: i.id,
                                oldQty: i.quantity,
                                newQty 
                            });
                            return { ...i, quantity: newQty };
                        }
                        return i;
                    });
                    return { items: updated };
                });
            },

            clearCart: () => set({ items: [] }),

            calculatePricing: () => {
                const items = get().items;
                const orderType = useOrderTypeStore.getState().orderType;
                
                const subtotal = items.reduce((acc, item) => {
                    const lineTotal = item.price * item.quantity;
                    console.log(`[CartStore] Price Calc: ${item.name} (₨${item.price} × ${item.quantity}) = ₨${lineTotal}`);
                    return acc + lineTotal;
                }, 0);
                
                const tax = subtotal * TAX_RATE;
                const deliveryFee = orderType === 'online' ? ONLINE_DELIVERY_FEE : 0;
                const discount = 0; 
                const total = subtotal + tax + deliveryFee - discount;

                console.log('[CartStore] Final Pricing:', {
                    itemCount: items.length,
                    subtotal: subtotal.toFixed(2),
                    tax: tax.toFixed(2),
                    deliveryFee: deliveryFee.toFixed(2),
                    total: total.toFixed(2),
                    orderType
                });

                return {
                    subtotal,
                    tax,
                    deliveryFee,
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
