import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { useCartStore } from '@/stores/useCartStore';
import { IMenuItem } from '@/types/menu';
import AnimatedContent from './animated-content';

interface MenuCardProps {
    item: IMenuItem;
    index?: number;
}

export function MenuCard({ item, index = 0 }: MenuCardProps) {
    const { addItem, setIsCartOpen } = useCartStore();

    const handleAddToCart = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        
        if (!item.isAvailable) {
            toast.error(`${item.name} is currently out of stock.`);
            return;
        }

        // Map backend schema to cart item with normalized ID
        const cartItem = {
            id: String(item._id),  // Ensure ID is always a string
            name: item.name,
            price: item.isDeal && item.dealPrice ? item.dealPrice : item.price,
            quantity: 1,
            image: item.image?.url || '',
            maxAvailable: item.maxAvailable,
        };
        console.log('[MenuCard] Adding to cart:', cartItem);
        addItem(cartItem);
        toast.success(`${item.name} added to cart!`);
        setIsCartOpen(false);
    };

    const displayPrice = item.isDeal && item.dealPrice ? item.dealPrice : item.price;
    const originalPrice = item.isDeal && item.dealPrice ? item.price : null;

    return (
        <AnimatedContent
            distance={20}
            delay={(index % 3) * 0.1}
            className="perspective"
        >
            <motion.div
                whileHover={{ y: -8, rotateX: 5 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="bg-gradient-to-br from-white via-gray-50 to-gray-100 rounded-3xl overflow-hidden group shadow-lg hover:shadow-2xl transition-all duration-400 relative border border-gray-200/50 flex flex-col h-full card-lift will-change-transform"
            >
                <Link to={`/product/${item._id}`} className="block relative">
                    <div className="aspect-[4/3] bg-gradient-to-br from-gray-100 to-gray-50 relative overflow-hidden flex items-center justify-center p-8 perspective-card">
                        {/* Background glow effect */}
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        
                        <motion.img
                            src={item.image?.url}
                            alt={item.name}
                            whileHover={{ scale: 1.15, rotate: 3 }}
                            transition={{ duration: 0.6, ease: "easeOut" }}
                            className="w-full h-full object-contain drop-shadow-xl relative z-10 will-change-transform"
                        />

                        {/* Status Badges with glassmorphism */}
                        <div className="absolute top-4 left-4 flex flex-col gap-2 z-20">
                            {item.isVegetarian && (
                                <motion.span 
                                    initial={{ opacity: 0, y: -10 }}
                                    whileHover={{ opacity: 1, y: 0 }}
                                    className="glass bg-green-500/20 border-green-400/30 text-green-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg flex items-center gap-1"
                                >
                                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                                    Veg
                                </motion.span>
                            )}
                            {item.isDeal && (
                                <motion.span 
                                    initial={{ opacity: 0, y: -10 }}
                                    whileHover={{ opacity: 1, y: 0 }}
                                    className="glass bg-red-500/20 border-red-400/30 text-red-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg flex items-center gap-1"
                                >
                                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                                    Deal
                                </motion.span>
                            )}
                            {!item.isAvailable && (
                                <motion.span 
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="glass bg-red-600/30 border-red-500/40 text-red-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg flex items-center gap-1 animate-pulse"
                                >
                                    <span className="w-2 h-2 rounded-full bg-red-600"></span>
                                    Out of Stock
                                </motion.span>
                            )}
                            {item.isAvailable && item.maxAvailable !== undefined && item.maxAvailable > 0 && item.maxAvailable <= 5 && (
                                <motion.span 
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="glass bg-amber-500/30 border-amber-400/40 text-amber-800 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg flex items-center gap-1"
                                >
                                    <span className="w-2 h-2 rounded-full bg-amber-600 animate-pulse"></span>
                                    Only {item.maxAvailable} Left
                                </motion.span>
                            )}
                        </div>
                    </div>
                </Link>

                <div className="p-6 flex flex-col flex-grow bg-gradient-to-b from-white to-gray-50/50">
                    <div className="flex justify-between items-start mb-2 gap-4">
                        <Link to={`/product/${item._id}`}>
                            <motion.h4 
                                whileHover={{ x: 4 }}
                                className="text-xl font-bold font-heading text-secondary group-hover:text-primary transition-colors line-clamp-1 will-change-transform"
                            >
                                {item.name}
                            </motion.h4>
                        </Link>
                    </div>

                    <p className="text-gray-500 text-sm mb-6 line-clamp-2 leading-relaxed flex-grow">
                        {item.description.substr(0, 44)}...
                    </p>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-200/50">
                        <div className="flex flex-col">
                            <span className="text-sm text-gray-400 font-medium">Price</span>
                            <div className="flex items-center gap-2">
                                <motion.span 
                                    initial={{ opacity: 0 }}
                                    whileInView={{ opacity: 1 }}
                                    className="text-2xl font-bold text-secondary font-heading"
                                >
                                    ₨{displayPrice.toFixed(2)}
                                </motion.span>
                                {originalPrice && (
                                    <span className="text-sm text-gray-400 line-through">₨{originalPrice.toFixed(2)}</span>
                                )}
                            </div>
                        </div>
                        <motion.button
                            whileHover={item.isAvailable ? { scale: 1.1 } : {}}
                            whileTap={item.isAvailable ? { scale: 0.85 } : {}}
                            onClick={handleAddToCart}
                            disabled={!item.isAvailable}
                            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg ${
                                item.isAvailable 
                                    ? 'bg-gradient-to-br from-secondary to-secondary/80 text-white hover:from-primary hover:to-orange-500 hover:shadow-xl hover:shadow-primary/30 active:scale-95' 
                                    : 'bg-gray-300 text-gray-400 cursor-not-allowed shadow-none'
                            }`}
                            aria-label="Add to cart"
                        >
                            <ShoppingCart size={20} />
                        </motion.button>
                    </div>
                </div>
            </motion.div>
        </AnimatedContent>
    );
}
