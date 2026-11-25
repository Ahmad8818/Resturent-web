import React, { useEffect, useRef, useState } from 'react';
import { useParams, Navigate, Link } from 'react-router-dom';
import gsap from 'gsap';
import { motion } from 'framer-motion';
import { useMenuItem } from '@/hooks/useMenu';
import { useCartStore } from '@/stores/useCartStore';
import { ArrowLeft, ShoppingCart, Star, StarHalf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import toast from 'react-hot-toast';
import { ProductReviews } from '@/components/sections/ProductReviews';
import { isAxiosError } from 'axios';

export const ProductDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const pageRef = useRef<HTMLDivElement>(null);
    const imageRef = useRef<HTMLDivElement>(null);
    const [activeTab, setActiveTab] = useState<'ingredients' | 'reviews'>('ingredients');
    
    const { addItem, setIsCartOpen } = useCartStore();

    // Fetch the detailed item via React Query
    const { data: menuData, isLoading, isError, error } = useMenuItem(id || '');
    const product = menuData?.data;

    useEffect(() => {
        window.scrollTo(0, 0);
        if (pageRef.current) {
            gsap.fromTo(pageRef.current,
                { opacity: 0, y: 20 },
                { opacity: 1, y: 0, duration: 0.8, ease: 'power2.inOut' }
            );
        }
    }, [id]);

    const handleAddToCart = async () => {
        if (!product) return;
        if (!product.isAvailable) {
            toast.error(`${product.name} is currently out of stock.`);
            return;
        }
        const added = await addItem({
            id: String(product._id),  // Ensure ID is always a string
            name: product.name,
            price: product.price,
            image: product.image?.url || '',
            maxAvailable: product.maxAvailable,
        });
        if (!added) return;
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
                    <motion.div 
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="h-96 bg-gradient-to-br from-gray-200 to-gray-100 animate-pulse rounded-3xl"
                    />
                    <div className="space-y-6">
                        <motion.div 
                            animate={{ opacity: [0.5, 1, 0.5] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="h-10 bg-gradient-to-br from-gray-200 to-gray-100 animate-pulse rounded-md w-3/4"
                        />
                        <motion.div 
                            animate={{ opacity: [0.5, 1, 0.5] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="h-6 bg-gradient-to-br from-gray-200 to-gray-100 animate-pulse rounded-md w-1/4"
                        />
                        <motion.div 
                            animate={{ opacity: [0.5, 1, 0.5] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="h-32 bg-gradient-to-br from-gray-200 to-gray-100 animate-pulse rounded-md w-full"
                        />
                        <motion.div 
                            animate={{ opacity: [0.5, 1, 0.5] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="h-16 bg-gradient-to-br from-gray-200 to-gray-100 animate-pulse rounded-2xl w-full"
                        />
                    </div>
                </div>
            </div>
        );
    }

    const isOutOfStock = isAxiosError<{ code?: string }>(error)
        && error.response?.data?.code === 'OUT_OF_STOCK';

    if (isError || !product) {
        if (isOutOfStock) {
            return (
                <div className="pt-32 pb-20 min-h-screen container mx-auto px-6 text-center">
                    <h1 className="text-3xl font-heading text-secondary">Product unavailable</h1>
                    <p className="mt-3 text-gray-600">This product is currently out of stock at your selected branch.</p>
                    <Link to="/menu" className="mt-6 inline-flex text-primary font-bold">Back to Menu</Link>
                </div>
            );
        }
        return <Navigate to="/" replace />;
    }

    return (
        <div ref={pageRef} className="pt-32 pb-20 bg-gradient-to-b from-white via-gray-50 to-white min-h-screen">
            <div className="container mx-auto px-6">
                {/* Back Button */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4 }}
                >
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 text-gray-400 hover:text-primary transition-colors mb-8 font-bold group"
                    >
                        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                        Back to Menu
                    </Link>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
                    {/* Left Column: Image Area with 3D Effect */}
                    <motion.div
                        ref={imageRef}
                        initial={{ opacity: 0, scale: 0.9, rotateX: -20 }}
                        animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                        transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
                        className="perspective"
                    >
                        <div 
                            className="bg-gradient-to-br from-white via-gray-50 to-gray-100 rounded-3xl p-8 flex items-center justify-center shadow-2xl border border-gray-200/50 relative overflow-hidden will-change-transform"
                            style={{ perspective: '1000px' }}
                        >
                            {/* Background glow */}
                            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 opacity-50" />
                            
                            {/* Glass reflection effect */}
                            <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                            
                            <motion.img 
                                src={product.image?.url} 
                                alt={product.name}
                                whileHover={{ scale: 1.15, rotateY: 10 }}
                                transition={{ duration: 0.6, ease: "easeOut" }}
                                className="max-h-[400px] object-contain drop-shadow-2xl relative z-10 will-change-transform cursor-pointer"
                            />
                        </div>
                    </motion.div>

                    {/* Right Column: Info with staggered animations */}
                    <motion.div 
                        className="space-y-6"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                    >
                        <motion.div className="flex flex-col gap-2">
                            <div className="flex items-center gap-2">
                                {product.isVegetarian && (
                                    <motion.span 
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="glass bg-green-500/20 border-green-400/30 text-green-600 text-[10px] font-black uppercase tracking-[2px] px-3 py-1 rounded-full flex items-center gap-1"
                                    >
                                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                                        Veg
                                    </motion.span>
                                )}
                                {!product.isAvailable && (
                                    <motion.span 
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="glass bg-red-500/20 border-red-400/30 text-red-500 text-[10px] font-black uppercase tracking-[2px] px-3 py-1 rounded-full animate-pulse"
                                    >
                                        Out of Stock
                                    </motion.span>
                                )}
                                {product.isAvailable && product.maxAvailable !== undefined && product.maxAvailable > 0 && product.maxAvailable <= 5 && (
                                    <motion.span 
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="glass bg-amber-500/20 border-amber-400/30 text-amber-600 text-[10px] font-black uppercase tracking-[2px] px-3 py-1 rounded-full"
                                    >
                                        Only {product.maxAvailable} Left
                                    </motion.span>
                                )}
                            </div>
                            <motion.h1 
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="text-4xl md:text-5xl font-heading text-secondary"
                            >
                                {product.name}
                            </motion.h1>
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.4 }}
                                className="flex items-center gap-2"
                            >
                                <div className="flex">{renderStars(product.averageRating)}</div>
                                <span className="text-sm font-bold text-gray-500">
                                    {product.averageRating} ({product.ratingsQuantity} reviews)
                                </span>
                            </motion.div>
                        </motion.div>

                        <motion.p 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.4 }}
                            className="text-3xl font-heading bg-gradient-to-r from-primary to-orange-500 bg-clip-text text-transparent"
                        >
                            ₨{product.price.toFixed(2)}
                        </motion.p>

                        <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            className="glass-card p-6 rounded-2xl"
                        >
                            <h3 className="text-lg font-bold text-secondary mb-2">Description</h3>
                            <p className="text-gray-600 leading-relaxed">{product.description}</p>
                            
                            {product.preparationTime && (
                                <p className="text-sm text-gray-500 mt-4 font-medium">
                                    ⏳ Preparation time: ~{product.preparationTime} minutes
                                </p>
                            )}
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.6 }}
                        >
                            <Button
                                onClick={handleAddToCart}
                                disabled={!product.isAvailable || (product.maxAvailable !== undefined && product.maxAvailable <= 0)}
                                className="w-full py-8 text-xl rounded-2xl flex items-center justify-center gap-4 group overflow-hidden relative bg-gradient-to-r from-amber-200 to-amber-400 hover:from-amber-300 hover:to-amber-100 shadow-lg hover:shadow-xl transition-all duration-300"
                            >
                                <div className="absolute inset-0 bg-amber-300 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 skew-x-[-20deg]" />
                                <ShoppingCart size={24} />
                                {product.isAvailable && product.maxAvailable !== 0 ? 'Add to Cart' : 'Unavailable'}
                            </Button>
                        </motion.div>
                    </motion.div>
                </div>

                {/* Tab Navigation with glassmorphism */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                    className="mb-20"
                >
                    <div className="flex flex-wrap border-b border-gray-200">
                        {['ingredients', 'reviews'].map((tab, index) => (
                            <motion.button
                                key={tab}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.7 + index * 0.1 }}
                                onClick={() => setActiveTab(tab as 'ingredients' | 'reviews')}
                                className={`py-4 px-6 text-lg font-bold transition-all border-b-2 outline-none ${activeTab === tab
                                        ? 'border-primary text-primary'
                                        : 'border-transparent text-gray-400 hover:text-gray-600'
                                    }`}
                            >
                                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                            </motion.button>
                        ))}
                    </div>

                    {/* Tab Content with smooth transitions */}
                    <motion.div 
                        className="py-8 min-h-[150px]"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        key={activeTab}
                    >
                        {activeTab === 'ingredients' && (
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.4 }}
                                className="space-y-2"
                            >
                                {product.ingredients && product.ingredients.length > 0 ? (
                                    <ul className="space-y-3">
                                        {product.ingredients.map((ing: string, i: number) => (
                                            <motion.li 
                                                key={i}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: i * 0.05 }}
                                                className="flex items-center gap-3 text-gray-600 glass-card p-3 rounded-lg"
                                            >
                                                <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                                                {ing}
                                            </motion.li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-gray-400">No ingredients information available.</p>
                                )}
                            </motion.div>
                        )}
                        {activeTab === 'reviews' && (
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.4 }}
                            >
                                <ProductReviews 
                                    productId={product._id} 
                                    productName={product.name}
                                    isDeal={product.isDeal || false}
                                />
                            </motion.div>
                        )}
                    </motion.div>
                </motion.div>
            </div>
        </div>
    );
};
