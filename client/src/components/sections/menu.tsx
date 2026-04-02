import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ShoppingCart, Search } from 'lucide-react';
import toast from 'react-hot-toast';

import { Button } from '@/components/ui/button';
import AnimatedContent from '@/components/common/animated-content';
import { useCartStore } from '@/stores/useCartStore';
import { useMenu, useCategories } from '@/hooks/useMenu';
import { useDebounce } from '@/hooks/useDebounce';
import { IMenuItem } from '@/types/menu';

export function Menu() {
    const [searchParams, setSearchParams] = useSearchParams();

    // Controlled Filters State (synced with URL)
    const categoryParam = searchParams.get('category') || '';
    const searchParam = searchParams.get('search') || '';

    const [searchValue, setSearchValue] = useState(searchParam);
    const debouncedSearch = useDebounce(searchValue, 500);

    const { addItem, setIsCartOpen } = useCartStore();

    // Data Fetching Hooks
    const { data: categoriesData, isLoading: categoriesLoading } = useCategories();

    const menuFilters = useMemo(() => ({
        category: categoryParam || undefined,
        search: debouncedSearch || undefined,
        limit: 12, // Initial limit, could be extended for 'view more'
    }), [categoryParam, debouncedSearch]);

    const { data: menuData, isLoading: menuLoading, isError, fetchStatus } = useMenu(menuFilters);

    // Syncing search value to URL after debouncing (Optional, but keeps URL clean)
    useMemo(() => {
        if (debouncedSearch !== searchParam) {
            setSearchParams(prev => {
                const params = new URLSearchParams(prev);
                if (debouncedSearch) params.set('search', debouncedSearch);
                else params.delete('search');
                return params;
            }, { replace: true });
        }
    }, [debouncedSearch, searchParam, setSearchParams]);

    const handleCategorySelect = (categoryId: string) => {
        setSearchParams(prev => {
            const params = new URLSearchParams(prev);
            if (categoryId) params.set('category', categoryId);
            else params.delete('category');
            return params;
        });
    };

    const handleAddToCart = (item: IMenuItem) => {
        // Map backend schema to cart item
        const cartItem = {
            id: item._id,
            name: item.name,
            price: item.price,
            quantity: 1,
            image: item.image?.url || '',
        };
        addItem(cartItem);
        toast.success(`${item.name} added to cart!`);
        setIsCartOpen(false);
    };

    return (
        <section id="menu" className="py-20 bg-white min-h-screen">
            <div className="container mx-auto px-6 text-center">
                <AnimatedContent threshold={0.2}>
                    <h2 className="text-5xl font-heading text-secondary mb-12">Our Menu</h2>
                </AnimatedContent>

                {/* Filters Section */}
                <div className="max-w-4xl mx-auto mb-16 flex flex-col md:flex-row gap-6 items-center justify-between">
                    {/* Search Bar */}
                    <div className="relative w-full md:w-96 group">
                        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary transition-colors">
                            <Search size={20} />
                        </div>
                        <input
                            type="text"
                            placeholder="Search dishes..."
                            value={searchValue}
                            onChange={(e) => setSearchValue(e.target.value)}
                            className="cursor-pointer text-gray-500 w-full pl-12 pr-4 py-3 rounded-full border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-sm"
                        />
                    </div>

                    {/* Category Scroll */}
                    <div className="flex overflow-x-auto pb-4 md:pb-0 hide-scrollbar gap-3 w-full justify-start md:justify-end">
                        <button
                            onClick={() => handleCategorySelect('')}
                            className={`cursor-pointer px-6 py-2 rounded-full whitespace-nowrap transition-all flex-shrink-0 font-medium ${!categoryParam
                                ? 'bg-secondary text-white shadow-md'
                                : 'bg-gray-50 text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-gray-100'
                                }`}
                        >
                            All Categories
                        </button>

                        {!categoriesLoading && categoriesData?.data?.categories?.map((cat) => (
                            <button
                                key={cat._id}
                                onClick={() => handleCategorySelect(cat._id)}
                                className={`px-6 py-2 rounded-full whitespace-nowrap transition-all flex-shrink-0 font-medium ${categoryParam === cat._id
                                    ? 'bg-secondary cursor-pointer text-white shadow-md'
                                    : 'bg-gray-50 cursor-pointer text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-gray-100'
                                    }`}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Loading State */}
                {menuLoading && fetchStatus !== 'idle' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="animate-pulse bg-gray-100 rounded-2xl h-96"></div>
                        ))}
                    </div>
                )}

                {/* Error State */}
                {isError && !menuLoading && (
                    <div className="py-20 text-gray-500">
                        <p>Something went wrong while fetching the menu.</p>
                        <Button onClick={() => window.location.reload()} className="mt-4">Try Again</Button>
                    </div>
                )}

                {/* Empty State */}
                {!menuLoading && !isError && menuData?.data?.items?.length === 0 && (
                    <div className="py-20 text-gray-500 text-lg">
                        <p>No delicious dishes found matching your filters.</p>
                        <button onClick={() => { setSearchValue(''); handleCategorySelect(''); }} className="mt-4 text-primary font-semibold hover:underline">
                            Clear filters
                        </button>
                    </div>
                )}

                {/* Menu Grid */}
                {!menuLoading && !isError && menuData && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
                        {menuData.data.items.map((item, index) => (
                            <AnimatedContent
                                key={item._id}
                                distance={20}
                                delay={(index % 3) * 0.1}
                                className="bg-white rounded-3xl overflow-hidden group shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all duration-300 relative border border-gray-100 flex flex-col"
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
                                            <span className="text-2xl font-bold text-secondary font-heading">${item.price.toFixed(2)}</span>
                                        </div>
                                        <button
                                            onClick={(e) => {
                                                e.preventDefault();
                                                handleAddToCart(item);
                                            }}
                                            className="w-12 h-12 rounded-full bg-secondary text-white flex items-center justify-center hover:bg-primary transition-colors hover:shadow-lg hover:shadow-primary/30 active:scale-95"
                                            aria-label="Add to cart"
                                        >
                                            <ShoppingCart size={20} className={item.isAvailable ? '' : 'opacity-50'} />
                                        </button>
                                    </div>
                                </div>
                            </AnimatedContent>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
