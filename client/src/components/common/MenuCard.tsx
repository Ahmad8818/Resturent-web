import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';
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
        
        // Map backend schema to cart item
        const cartItem = {
            id: item._id,
            name: item.name,
            price: item.isDeal && item.dealPrice ? item.dealPrice : item.price,
            quantity: 1,
            image: item.image?.url || '',
        };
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
            className="bg-white rounded-3xl overflow-hidden group shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all duration-300 relative border border-gray-100 flex flex-col h-full"
        >
            <Link to={`/product/${item._id}`} className="block relative">
                <div className="aspect-[4/3] bg-gray-50 relative overflow-hidden flex items-center justify-center p-8">
                    <img
                        src={item.image?.url}
                        alt={item.name}
                        className="w-full h-full object-contain drop-shadow-xl group-hover:scale-110 transition-transform duration-700 ease-out"
                    />

                    {/* Status Badges */}
                    <div className="absolute top-4 left-4 flex flex-col gap-2">
                        {item.isVegetarian && (
                            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm flex items-center gap-1">
                                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                                Veg
                            </span>
                        )}
                        {item.isDeal && (
                            <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm flex items-center gap-1">
                                <span className="w-2 h-2 rounded-full bg-red-500"></span>
                                Deal
                            </span>
                        )}
                    </div>
                </div>
            </Link>

            <div className="p-6 flex flex-col flex-grow">
                <div className="flex justify-between items-start mb-2 gap-4">
                    <Link to={`/product/${item._id}`}>
                        <h4 className="text-xl font-bold font-heading text-secondary group-hover:text-primary transition-colors line-clamp-1">{item.name}</h4>
                    </Link>
                </div>

                <p className="text-gray-500 text-sm mb-6 line-clamp-2 leading-relaxed flex-grow">
                    {item.description}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div className="flex flex-col">
                        <span className="text-sm text-gray-400 font-medium">Price</span>
                        <div className="flex items-center gap-2">
                            <span className="text-2xl font-bold text-secondary font-heading">${displayPrice.toFixed(2)}</span>
                            {originalPrice && (
                                <span className="text-sm text-gray-400 line-through">${originalPrice.toFixed(2)}</span>
                            )}
                        </div>
                    </div>
                    <button
                        onClick={handleAddToCart}
                        className="w-12 h-12 rounded-full bg-secondary text-white flex items-center justify-center hover:bg-primary transition-colors hover:shadow-lg hover:shadow-primary/30 active:scale-95"
                        aria-label="Add to cart"
                    >
                        <ShoppingCart size={20} className={item.isAvailable ? '' : 'opacity-50'} />
                    </button>
                </div>
            </div>
        </AnimatedContent>
    );
}
