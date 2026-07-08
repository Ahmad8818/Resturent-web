import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem, PricingBreakdown } from '@/types/order';
import { useOrderTypeStore } from './useOrderTypeStore';
import toast from 'react-hot-toast';

const getCartItemId = (item: Omit<CartItem, 'quantity'>) => {
    const baseId = String(item.productId || item.id || '').trim();
    if (item.isDeal && item.dealId) {
        return `${baseId}:${item.dealId}`;
    }
    return baseId;
};

const resolveCartItem = (items: CartItem[], id: string) => {
    const normalized = String(id).trim();
    return items.find((item) => {
        const exactMatch = String(item.id).trim() === normalized;
        const productMatch = String(item.productId || item.id).trim() === normalized;
        const dealMatch = item.isDeal && item.dealId && `${String(item.productId || item.id).trim()}:${item.dealId}` === normalized;
        return exactMatch || productMatch || dealMatch;
    });
};

const saveBranchItems = (state: { currentBranchId: string | null; cartByBranch: Record<string, CartItem[]> }, nextItems: CartItem[]) => {
    if (!state.currentBranchId) return state.cartByBranch;
    return {
        ...state.cartByBranch,
        [state.currentBranchId]: nextItems,
    };
};

interface CartStore {
    items: CartItem[];
    currentBranchId: string | null;
    cartByBranch: Record<string, CartItem[]>;
    switchBranch: (branchId: string | null) => void;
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
            currentBranchId: null,
            cartByBranch: {},

            switchBranch: (branchId) => {
                set((state) => {
                    const branchCache = saveBranchItems(state, state.items);
                    return {
                        currentBranchId: branchId,
                        cartByBranch: branchCache,
                        items: branchId ? branchCache[branchId] ?? [] : [],
                    };
                });
            },

            addItem: (item) => {
                set((state) => {
                    if (!state.currentBranchId) {
                        toast.error('Please select a branch before adding items to cart.');
                        return { items: state.items, cartByBranch: state.cartByBranch };
                    }

                    const normalizedId = getCartItemId(item);
                    const existing = resolveCartItem(state.items, normalizedId);
                    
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
                            return { items: state.items, cartByBranch: state.cartByBranch };
                        }
                        const updated = state.items.map((i) => {
                            if (resolveCartItem([i], normalizedId)) {
                                return {
                                    ...i,
                                    quantity: i.quantity + 1,
                                    ...(item.isDeal ? {
                                        isDeal: true,
                                        dealId: item.dealId || i.dealId,
                                        dealType: item.dealType || i.dealType,
                                        dealName: item.dealName || i.dealName,
                                        originalPrice: item.originalPrice ?? i.originalPrice,
                                        discountedPrice: item.discountedPrice ?? i.discountedPrice,
                                        appliedDiscount: item.appliedDiscount ?? i.appliedDiscount,
                                        savings: item.savings ?? i.savings,
                                        metadata: item.metadata || i.metadata,
                                    } : {}),
                                };
                            }
                            return i;
                        });
                        console.log('[CartStore] Updated existing item quantity to:', existing.quantity + 1);
                        return { items: updated, cartByBranch: saveBranchItems(state, updated) };
                    }
                    const max = item.maxAvailable;
                    if (max !== undefined && max <= 0) {
                        toast.error(`${item.name} is currently out of stock.`);
                        return { items: state.items, cartByBranch: state.cartByBranch };
                    }
                    const newState = [...state.items, { ...item, id: normalizedId, quantity: 1 }];
                    console.log('[CartStore] Added new item with quantity 1');
                    return { items: newState, cartByBranch: saveBranchItems(state, newState) };
                });
            },

            removeItem: (id) => {
                set((state) => {
                    const normalizedId = String(id).trim();
                    console.log('[CartStore] Removing item:', { id, normalizedId });
                    const updated = state.items.filter((i) => !resolveCartItem([i], normalizedId));
                    return {
                        items: updated,
                        cartByBranch: saveBranchItems(state, updated),
                    };
                });
            },

            updateQuantity: (id, delta) => {
                set((state) => {
                    const normalizedId = String(id).trim();
                    const item = resolveCartItem(state.items, normalizedId);
                    if (!item) return { items: state.items, cartByBranch: state.cartByBranch };

                    const newQty = item.quantity + delta;
                    if (newQty < 1) return { items: state.items, cartByBranch: state.cartByBranch };

                    if (delta > 0 && item.maxAvailable !== undefined && newQty > item.maxAvailable) {
                        toast.error(`Only ${item.maxAvailable} units of ${item.name} are available.`);
                        return { items: state.items, cartByBranch: state.cartByBranch };
                    }

                    const updated = state.items.map((i) => {
                        if (resolveCartItem([i], normalizedId)) {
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
                    return { items: updated, cartByBranch: saveBranchItems(state, updated) };
                });
            },

            clearCart: () => set((state) => {
                const updated = [] as CartItem[];
                return {
                    items: updated,
                    cartByBranch: saveBranchItems(state, updated),
                };
            }),

            calculatePricing: () => {
                const items = get().items;
                const orderType = useOrderTypeStore.getState().orderType;
                
                const subtotal = items.reduce((acc, item) => {
                    const basePrice = item.originalPrice ?? item.price;
                    const lineTotal = basePrice * item.quantity;
                    console.log(`[CartStore] Price Calc: ${item.name} (₨${basePrice} × ${item.quantity}) = ₨${lineTotal}`);
                    return acc + lineTotal;
                }, 0);

                const discount = items.reduce((acc, item) => {
                    const savings = item.appliedDiscount ?? item.savings ?? 0;
                    return acc + (savings * item.quantity);
                }, 0);
                
                const discountedSubtotal = Math.max(0, subtotal - discount);
                const tax = discountedSubtotal * TAX_RATE;
                const deliveryFee = orderType === 'online' ? ONLINE_DELIVERY_FEE : 0;
                const total = discountedSubtotal + tax + deliveryFee;

                console.log('[CartStore] Final Pricing:', {
                    itemCount: items.length,
                    subtotal: subtotal.toFixed(2),
                    tax: tax.toFixed(2),
                    deliveryFee: deliveryFee.toFixed(2),
                    total: total.toFixed(2),
                    orderType
                });

                return {
                    subtotal: discountedSubtotal,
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
