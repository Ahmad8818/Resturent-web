import { create } from 'zustand';
import { Product, Review } from '../utils/dummyProducts';

interface ProductState {
    selectedProduct: Product | null;
    setSelectedProduct: (product: Product | null) => void;
    addReview: (productId: string, review: Review) => void;
}

export const useProductStore = create<ProductState>((set) => ({
    selectedProduct: null,
    setSelectedProduct: (product) => set({ selectedProduct: product }),
    addReview: (productId, review) => {
        console.log(`Submitting review for product ${productId}:`, review);
        set((state) => {
            if (state.selectedProduct?.id === productId) {
                return {
                    selectedProduct: {
                        ...state.selectedProduct,
                        reviews: [review, ...state.selectedProduct.reviews],
                    },
                };
            }
            return state;
        });
    },
}));
