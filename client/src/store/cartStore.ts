import { create } from 'zustand';
import { Product } from '../utils/dummyProducts';

interface CartItem extends Product {
    quantity: number;
}

interface CartState {
    cart: CartItem[];
    addToCart: (product: Product) => void;
    removeFromCart: (productId: string) => void;
    clearCart: () => void;
    getTotalItems: () => number;
    getTotalPrice: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
    cart: [],
    addToCart: (product) => {
        console.log('Adding to cart:', product.name);
        set((state) => {
            const existingItem = state.cart.find((item) => item.id === product.id);
            if (existingItem) {
                return {
                    cart: state.cart.map((item) =>
                        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
                    ),
                };
            }
            return { cart: [...state.cart, { ...product, quantity: 1 }] };
        });
    },
    removeFromCart: (productId) => {
        set((state) => ({
            cart: state.cart.filter((item) => item.id !== productId),
        }));
    },
    clearCart: () => set({ cart: [] }),
    getTotalItems: () => get().cart.reduce((total, item) => total + item.quantity, 0),
    getTotalPrice: () => get().cart.reduce((total, item) => total + item.price * item.quantity, 0),
}));
