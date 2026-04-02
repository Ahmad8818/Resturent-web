import React, { useEffect, useRef, useState } from 'react';
import { useParams, Navigate, Link } from 'react-router-dom';
import gsap from 'gsap';
import { useMenuItem } from '@/hooks/useMenu';
import { useCartStore } from '@/stores/useCartStore';
import { ArrowLeft, ShoppingCart, Star, StarHalf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import toast from 'react-hot-toast';

export const ProductDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const pageRef = useRef<HTMLDivElement>(null);
    const [activeTab, setActiveTab] = useState<'ingredients' | 'reviews'>('ingredients');
    
    const { addItem, setIsCartOpen } = useCartStore();

    // Fetch the detailed item via React Query
    const { data: menuData, isLoading, isError } = useMenuItem(id || '');
    const product = menuData?.data;

    useEffect(() => {
        window.scrollTo(0, 0);
        if (pageRef.current) {
            gsap.fromTo(pageRef.current,
                { opacity: 0 },
                { opacity: 1, duration: 0.8, ease: 'power2.inOut' }
            );
        }
    }, [id]);

    const handleAddToCart = () => {
        if (!product) return;
        addItem({
            id: product._id,
            name: product.name,
            price: product.price,
            image: product.image?.url || '',
        });
        toast.success(`${product.name} added to cart!`);
        setIsCartOpen(false);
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

    if (isLoading) {
        return (
            <div className="pt-32 pb-20 min-h-screen container mx-auto px-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    <div className="h-96 bg-gray-200 animate-pulse rounded-3xl" />
                    <div className="space-y-6">
                        <div className="h-10 bg-gray-200 animate-pulse rounded-md w-3/4" />
                        <div className="h-6 bg-gray-200 animate-pulse rounded-md w-1/4" />
                        <div className="h-32 bg-gray-200 animate-pulse rounded-md w-full" />
                        <div className="h-16 bg-gray-200 animate-pulse rounded-2xl w-full" />
                    </div>
                </div>
            </div>
        );
    }

    if (isError || !product) {
        return <Navigate to="/" replace />;
    }

    return (
        <div ref={pageRef} className="pt-32 pb-20 bg-gray-50 min-h-screen">
            <div className="container mx-auto px-6">
                {/* Back Button */}
                <Link
                    to="/"
                    className="inline-flex items-center gap-2 text-gray-400 hover:text-primary transition-colors mb-8 font-bold group"
                >
                    <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Menu
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
                    {/* Left Column: Image Area */}
                    <div className="bg-white rounded-3xl p-8 flex items-center justify-center shadow-sm">
                        <img 
                            src={product.image?.url} 
                            alt={product.name} 
                            className="max-h-[400px] object-contain drop-shadow-2xl"
                        />
                    </div>

                    {/* Right Column: Info */}
                    <div className="space-y-6">
                        <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-2">
                                {product.isVegetarian && (
                                    <span className="bg-green-100 text-green-700 text-[10px] font-black uppercase tracking-[2px] px-3 py-1 rounded-full flex items-center gap-1">
                                        <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                        Veg
                                    </span>
                                )}
                                {!product.isAvailable && (
                                    <span className="bg-red-100 text-red-500 text-[10px] font-black uppercase tracking-[2px] px-3 py-1 rounded-full">
                                        Out of Stock
                                    </span>
                                )}
                            </div>
                            <h1 className="text-4xl md:text-5xl font-heading text-secondary">{product.name}</h1>
                            <div className="flex items-center gap-2">
                                <div className="flex">{renderStars(product.averageRating)}</div>
                                <span className="text-sm font-bold text-gray-500">
                                    {product.averageRating} ({product.ratingsQuantity} reviews)
                                </span>
                            </div>
                        </div>

                        <p className="text-3xl font-heading text-primary">${product.price.toFixed(2)}</p>

                        <div className="border-t border-b border-gray-100 py-6">
                            <h3 className="text-lg font-bold text-secondary mb-2 mt-4">Description</h3>
                            <p className="text-gray-500 leading-relaxed">{product.description}</p>
                            
                            {product.preparationTime && (
                                <p className="text-sm text-gray-400 mt-4 font-medium">
                                    ⏳ Preparation time: ~{product.preparationTime} minutes
                                </p>
                            )}
                        </div>

                        <Button
                            onClick={handleAddToCart}
                            disabled={!product.isAvailable}
                            className="w-full py-8 text-xl rounded-2xl flex items-center justify-center gap-4 group overflow-hidden relative"
                        >
                            <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 skew-x-[-20deg]" />
                            <ShoppingCart size={24} />
                            Add to Cart
                        </Button>
                    </div>
                </div>

                {/* Tab Navigation */}
                <div className="mb-20">
                    <div className="flex flex-wrap border-b border-gray-200">
                        <button
                            onClick={() => setActiveTab('ingredients')}
                            className={`py-4 px-6 text-lg font-bold transition-colors border-b-2 outline-none ${activeTab === 'ingredients'
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-gray-400 hover:text-gray-600'
                                }`}
                        >
                            Ingredients
                        </button>
                        <button
                            onClick={() => setActiveTab('reviews')}
                            className={`py-4 px-6 text-lg font-bold transition-colors border-b-2 outline-none ${activeTab === 'reviews'
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-gray-400 hover:text-gray-600'
                                }`}
                        >
                            User Reviews
                        </button>
                    </div>

                    {/* Tab Content */}
                    <div className="py-8 min-h-[150px]">
                        {activeTab === 'ingredients' && (
                            <div className="animate-in fade-in duration-500">
                                {product.ingredients && product.ingredients.length > 0 ? (
                                    <ul className="list-disc pl-5 text-gray-500 space-y-2">
                                        {product.ingredients.map((ing: string, i: number) => (
                                            <li key={i}>{ing}</li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-gray-400">No ingredients information available.</p>
                                )}
                            </div>
                        )}
                        {activeTab === 'reviews' && (
                            <div className="animate-in fade-in duration-500 text-gray-400">
                                <p>Reviews are currently fetched dynamically through the reviews service.</p>
                                {/* Implement future ReviewList rendering here */}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
