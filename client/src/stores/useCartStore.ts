import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem, PricingBreakdown } from '@/types/order';
import { useOrderTypeStore } from './useOrderTypeStore';
import toast from 'react-hot-toast';
import { isAxiosError } from 'axios';
import { menuService } from '@/services/menu.service';
import { toCartAvailabilityItem } from '@/utils/cartAvailability';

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
    addItem: (item: Omit<CartItem, 'quantity'>) => Promise<boolean>;
    removeItem: (id: string) => void;
    updateQuantity: (id: string, delta: number) => Promise<boolean>;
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

            addItem: async (item) => {
                const state = get();
                if (!state.currentBranchId) {
                    toast.error('Please select a branch before adding items to cart.');
                    return false;
                }

                const branchId = state.currentBranchId;
                const normalizedId = getCartItemId(item);
                const existing = resolveCartItem(state.items, normalizedId);
                const quantity = (existing?.quantity ?? 0) + 1;
                const cartLine: CartItem = { ...item, id: normalizedId, quantity };
                const validationItems = state.items.map((cartItem) =>
                    resolveCartItem([cartItem], normalizedId)
                        ? toCartAvailabilityItem(cartLine)
                        : toCartAvailabilityItem(cartItem)
                );
                if (!existing) validationItems.push(toCartAvailabilityItem(cartLine));

                try {
                    await menuService.validateCartItem({ items: validationItems }, branchId);
                } catch (error) {
                    const message = isAxiosError<{ message?: string }>(error)
                        ? error.response?.data?.message || 'Unable to verify availability. Please try again.'
                        : 'Unable to verify availability. Please try again.';
                    toast.error(message);
                    return false;
                }

                if (get().currentBranchId !== branchId) {
                    toast.error('Your selected branch changed. Please add the item again.');
                    return false;
                }

                set((current) => {
                    const currentItem = resolveCartItem(current.items, normalizedId);
                    if (currentItem) {
                        const updated = current.items.map((cartItem) => {
                            if (!resolveCartItem([cartItem], normalizedId)) return cartItem;
                            return {
                                ...cartItem,
                                quantity: cartItem.quantity + 1,
                                ...(item.isDeal ? {
                                    isDeal: true,
                                    dealId: item.dealId || cartItem.dealId,
                                    dealType: item.dealType || cartItem.dealType,
                                    dealName: item.dealName || cartItem.dealName,
                                    originalPrice: item.originalPrice ?? cartItem.originalPrice,
                                    discountedPrice: item.discountedPrice ?? cartItem.discountedPrice,
                                    appliedDiscount: item.appliedDiscount ?? cartItem.appliedDiscount,
                                    savings: item.savings ?? cartItem.savings,
                                    metadata: item.metadata || cartItem.metadata,
                                } : {}),
                            };
                        });
                        return { items: updated, cartByBranch: saveBranchItems(current, updated) };
                    }
                    const updated = [...current.items, { ...item, id: normalizedId, quantity: 1 }];
                    return { items: updated, cartByBranch: saveBranchItems(current, updated) };
                });
                return true;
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

            updateQuantity: async (id, delta) => {
                const state = get();
                const normalizedId = String(id).trim();
                const item = resolveCartItem(state.items, normalizedId);
                if (!item) return false;

                const newQty = item.quantity + delta;
                if (newQty < 1) return false;

                if (delta > 0) {
                    if (!state.currentBranchId) {
                        toast.error('Please select a branch before changing item quantity.');
                        return false;
                    }

                    const branchId = state.currentBranchId;
                    const validationItems = state.items.map((cartItem) =>
                        resolveCartItem([cartItem], normalizedId)
                            ? toCartAvailabilityItem(cartItem, newQty)
                            : toCartAvailabilityItem(cartItem)
                    );
                    try {
                        await menuService.validateCartItem({ items: validationItems }, branchId);
                    } catch (error) {
                        const message = isAxiosError<{ message?: string }>(error)
                            ? error.response?.data?.message || 'Unable to verify availability. Please try again.'
                            : 'Unable to verify availability. Please try again.';
                        toast.error(message);
                        return false;
                    }
                    if (get().currentBranchId !== branchId) {
                        toast.error('Your selected branch changed. Please try again.');
                        return false;
                    }
                }

                set((current) => {
                    const updated = current.items.map((i) => {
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
                    return { items: updated, cartByBranch: saveBranchItems(current, updated) };
                });
                return true;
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
