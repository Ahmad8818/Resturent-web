import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { menuItems } from '@/data/menu';
import AnimatedContent from '@/components/common/animated-content';
import { useCartStore } from '@/stores/useCartStore';
import toast from 'react-hot-toast';

// Import all food images
import f1 from '@/assets/f1.png';
import f2 from '@/assets/f2.png';
import f3 from '@/assets/f3.png';
import f4 from '@/assets/f4.png';
import f5 from '@/assets/f5.png';
import f6 from '@/assets/f6.png';
import f7 from '@/assets/f7.png';
import f8 from '@/assets/f8.png';
import f9 from '@/assets/f9.png';

const images: Record<string, string> = {
    'f1.png': f1, 'f2.png': f2, 'f3.png': f3,
    'f4.png': f4, 'f5.png': f5, 'f6.png': f6,
    'f7.png': f7, 'f8.png': f8, 'f9.png': f9,
};

const categories = ['All', 'Burger', 'Pizza', 'Pasta', 'Fries'] as const;

export function Menu() {
    const [activeCategory, setActiveCategory] = useState<typeof categories[number]>('All');
    const [visibleCount, setVisibleCount] = useState(6);
    const { addItem, setIsCartOpen } = useCartStore();

    const filteredItems = activeCategory === 'All'
        ? menuItems
        : menuItems.filter(item => item.category === activeCategory);

    const displayItems = filteredItems.slice(0, visibleCount);

    const handleAddToCart = (item: typeof menuItems[0]) => {
        addItem(item);
        toast.success(`${item.name} added to cart!`);
        setIsCartOpen(false);
    };

    return (
        <section id="menu" className="py-20 bg-white">
            <div className="container mx-auto px-6 text-center">
                <AnimatedContent threshold={0.2}>
                    <h2 className="text-5xl font-heading text-secondary mb-12">Our Menu</h2>
                </AnimatedContent>

                {/* Category Filters */}
                <div className="flex flex-wrap justify-center gap-4 mb-16">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => {
                                setActiveCategory(cat);
                                setVisibleCount(6); // Reset count on category change
                            }}
                            className={`px-8 py-2 rounded-full transition-all tracking-wider ${activeCategory === cat
                                ? 'bg-secondary text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Menu Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {displayItems.map((item, index) => (
                        <AnimatedContent
                            key={item.id}
                            distance={30}
                            delay={(index % 3) * 0.1}
                            className="bg-secondary rounded-2xl overflow-hidden group shadow-xl relative"
                        >
                            <Link to={`/product/${item.id}`} className="block">
                                <div className="bg-[#f1f2f3] p-8 h-64 flex items-center justify-center overflow-hidden">
                                    <img
                                        src={images[item.image]}
                                        alt={item.name}
                                        className="h-full object-contain drop-shadow-2xl transition-transform duration-500 group-hover:scale-110"
                                    />
                                </div>
                                <div className="p-6 text-left text-white">
                                    <h4 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors">{item.name}</h4>
                                    <p className="text-gray-400 text-sm mb-6 line-clamp-2">
                                        {item.description}
                                    </p>
                                    <div className="flex items-center justify-between">
                                        <span className="text-xl font-bold">${item.price}</span>
                                        <button
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                handleAddToCart(item);
                                            }}
                                            className="bg-primary text-secondary p-2 rounded-full hover:bg-orange-400 transition-colors z-10 relative"
                                        >
                                            <ShoppingCart size={20} />
                                        </button>
                                    </div>
                                </div>
                            </Link>
                        </AnimatedContent>
                    ))}
                </div>

                {visibleCount < filteredItems.length && (
                    <div className="mt-16">
                        <Button
                            variant="primary"
                            size="lg"
                            onClick={() => setVisibleCount(prev => prev + 3)}
                        >
                            View More
                        </Button>
                    </div>
                )}
            </div>
        </section>
    );
}
