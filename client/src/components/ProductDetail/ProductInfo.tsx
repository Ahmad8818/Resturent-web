import React from 'react';
import { ShoppingCart, Star, StarHalf } from 'lucide-react';
import { Product } from '@/data/dummyProducts';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/stores/useCartStore';
import toast from 'react-hot-toast';

interface ProductInfoProps {
    product: Product;
}

export const ProductInfo: React.FC<ProductInfoProps> = ({ product }) => {
    // Use global cart store 
    const { addItem, setIsCartOpen } = useCartStore();

    const handleAddToCart = () => {
        // Map Product to CartItem format expected by the global store with normalized ID
        addItem({
            id: String(product.id),  // Ensure ID is always a string
            name: product.name,
            price: product.price,
            image: product.images[0]?.split('/').pop() || 'default.png', // Fallback or extract filename
        });
        toast.success(`${product.name} added to cart!`);
        setIsCartOpen(false); // Open drawer as feedback
    };

    const renderStars = (rating: number) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;

        for (let i = 0; i < 5; i++) {
            if (i < fullStars) {
                stars.push(<Star key={i} size={18} className="fill-yellow-400 text-yellow-400" />);
            } else if (i === fullStars && hasHalfStar) {
                stars.push(<StarHalf key={i} size={18} className="fill-yellow-400 text-yellow-400" />);
            } else {
                stars.push(<Star key={i} size={18} className="text-gray-300" />);
            }
        }
        return stars;
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                    <span className="bg-primary/10 text-primary text-[10px] font-black uppercase tracking-[2px] px-3 py-1 rounded-full">
                        {product.category}
                    </span>
                    {!product.availability && (
                        <span className="bg-red-100 text-red-500 text-[10px] font-black uppercase tracking-[2px] px-3 py-1 rounded-full">
                            Out of Stock
                        </span>
                    )}
                </div>
                <h1 className="text-4xl md:text-5xl font-heading text-secondary">{product.name}</h1>
                <div className="flex items-center gap-2">
                    <div className="flex">{renderStars(product.rating)}</div>
                    <span className="text-sm font-bold text-gray-500">
                        {product.rating} ({product.reviews.length} reviews)
                    </span>
                </div>
            </div>

            <p className="text-3xl font-heading text-primary">₨{product.price.toFixed(2)}</p>

            <div className="border-t border-b border-gray-100 py-6">
                {/* Updated: Added review count above description */}
                <div className="flex items-center gap-2 mb-2 text-primary font-bold">
                    <Star size={18} className="fill-primary" />
                    <span>User Reviews: {product.reviews.length}</span>
                </div>
                <h3 className="text-lg font-bold text-secondary mb-2 mt-4">Description</h3>
                <p className="text-gray-500 leading-relaxed">{product.description}</p>
            </div>

            <Button
                onClick={handleAddToCart}
                disabled={!product.availability}
                className="w-full py-8 text-xl rounded-2xl flex items-center justify-center gap-4 group overflow-hidden relative"
            >
                <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 skew-x-[-20deg]" />
                <ShoppingCart size={24} />
                Add to Cart
            </Button>
        </div>
    );
};

