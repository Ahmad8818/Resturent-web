import { Link } from 'react-router-dom';
import { ShoppingCart, Flame, Leaf, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { useCartStore } from '@/stores/useCartStore';
import { IMenuItem } from '@/types/menu';
import AnimatedContent from './animated-content';
import { isDealCurrentlyAvailable } from '@/utils/dealAvailability';

interface MenuCardProps {
    item: IMenuItem;
    index?: number;
}

export function MenuCard({ item, index = 0 }: MenuCardProps) {
    const { addItem, setIsCartOpen } = useCartStore();

    const handleAddToCart = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        
        if (!item.isAvailable || (item.maxAvailable !== undefined && item.maxAvailable <= 0) || (item.dealId && !isDealCurrentlyAvailable(item))) {
            toast.error(`${item.name} is currently unavailable.`);
            return;
        }

        const cartItem = {
            id: String(item._id),
            name: item.name,
            price: item.isDeal && item.dealPrice ? item.dealPrice : item.price,
            quantity: 1,
            image: item.image?.url || '',
            maxAvailable: item.maxAvailable,
            ...(item.dealId ? { isDeal: true, dealId: item.dealId, productId: item.dealId } : {}),
        };
        
        void addItem(cartItem).then((added) => {
            if (!added) return;
            toast.success(`${item.name} added to cart!`);
            setIsCartOpen(false);
        });
    };

    const displayPrice = item.isDeal && item.dealPrice ? item.dealPrice : item.price;
    const originalPrice = item.isDeal && item.dealPrice ? item.price : null;

    return (
        <AnimatedContent
            distance={16}
            delay={(index % 4) * 0.05}
            className="w-full"
        >
            <motion.div
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                className="group relative flex flex-col h-full overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm hover:shadow-xl transition-all duration-300 ease-out will-change-transform"
            >
                {/* Image Section */}
                <Link to={`/product/${item._id}`} className="relative block aspect-[4/3] w-full overflow-hidden bg-gray-50/70 select-none">
                    {/* Hover Glow Layer */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10" />
                    
                    <motion.img
                        src={item.image?.url}
                        alt={item.name}
                        whileHover={{ scale: 1.06 }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                        className="h-full w-full object-cover relative z-0 will-change-transform"
                        loading="lazy"
                    />

                    {/* Minimalist Top Action/Status Badges */}
                    <div className="absolute top-2 left-2 right-2 flex flex-wrap gap-1.5 z-20 pointer-events-none">
                        {item.isVegetarian && (
                            <span className="inline-flex items-center gap-1 backdrop-blur-md bg-emerald-500/90 text-white px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider shadow-sm">
                                <Leaf size={10} className="fill-current" />
                                Veg
                            </span>
                        )}
                        {item.isDeal && (
                            <span className="inline-flex items-center gap-1 backdrop-blur-md bg-amber-500/90 text-white px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider shadow-sm">
                                <Flame size={10} className="fill-current" />
                                Deal
                            </span>
                        )}
                        {!item.isAvailable && (
                            <span className="inline-flex items-center backdrop-blur-md bg-gray-900/80 text-gray-200 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider shadow-sm">
                                Sold Out
                            </span>
                        )}
                        {item.isAvailable && item.maxAvailable !== undefined && item.maxAvailable > 0 && item.maxAvailable <= 5 && (
                            <span className="inline-flex items-center backdrop-blur-md bg-rose-500/90 text-white px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider shadow-sm animate-pulse">
                                Only {item.maxAvailable} Left
                            </span>
                        )}
                    </div>
                </Link>

                {/* Content Details Block */}
                <div className="flex flex-col flex-grow p-4 md:p-5">
                    <div className="mb-1">
                        <Link to={`/product/${item._id}`}>
                            <h4 className="text-base md:text-lg font-bold tracking-tight text-gray-900 line-clamp-1 group-hover:text-primary transition-colors duration-200">
                                {item.name}
                            </h4>
                        </Link>
                    </div>

                    {/* Responsive Line Clamp Descriptors */}
                    <p className="text-xs md:text-sm text-gray-500 line-clamp-2 leading-relaxed mb-4 flex-grow">
                        {item.description}
                    </p>

                    {/* Footer Row */}
                    <div className="flex items-center justify-between gap-4 pt-3 border-t border-gray-50">
                        <div className="flex flex-col">
                            <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-400">Price</span>
                            <div className="flex items-baseline gap-1.5">
                                <span className="text-lg md:text-xl font-extrabold text-gray-900 tracking-tight">
                                    ₨{displayPrice.toFixed(0)}
                                </span>
                                {originalPrice && (
                                    <span className="text-xs text-gray-400 line-through font-medium">
                                        ₨{originalPrice.toFixed(0)}
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-2 text-gray-500 text-xs">
                            <Star size={14} className="text-amber-500" />
                            <span className="font-semibold text-gray-900">{(item.averageRating || 0).toFixed(1)}</span>
                            <span>({item.ratingsQuantity || 0})</span>
                        </div>

                        {/* Interactive Floating Micro-Button */}
                        <motion.button
                            whileHover={item.isAvailable ? { scale: 1.05 } : {}}
                            whileTap={item.isAvailable ? { scale: 0.95 } : {}}
                            onClick={handleAddToCart}
                            disabled={!item.isAvailable || (item.maxAvailable !== undefined && item.maxAvailable <= 0) || (!!item.dealId && !isDealCurrentlyAvailable(item))}
                            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200 ${
                                item.isAvailable 
                                    ? 'bg-gray-900 text-white hover:bg-primary shadow-sm hover:shadow-md hover:shadow-primary/20' 
                                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            }`}
                            aria-label="Add to cart"
                        >
                            <ShoppingCart size={16} strokeWidth={2.5} />
                        </motion.button>
                    </div>
                </div>
            </motion.div>
        </AnimatedContent>
    );
}