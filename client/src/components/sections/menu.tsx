import { useMemo, useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, ChevronDown } from 'lucide-react';
import { motion } from 'framer-motion';

import { Button } from '@/components/ui/button';
import AnimatedContent from '@/components/common/animated-content';
import { useMenu, useCategories } from '@/hooks/useMenu';
import { useDebounce } from '@/hooks/useDebounce';
import { MenuCard } from '@/components/common/MenuCard';

export function Menu() {
    const [searchParams, setSearchParams] = useSearchParams();

    // Controlled Filters State (synced with URL)
    const categoryParam = searchParams.get('category') || '';
    const searchParam = searchParams.get('search') || '';

    const [searchValue, setSearchValue] = useState(searchParam);
    const [displayLimit, setDisplayLimit] = useState(12); // Infinite scroll limit
    const debouncedSearch = useDebounce(searchValue, 500);
    const observerTarget = useRef<HTMLDivElement>(null);

    // Data Fetching Hooks
    const { data: categoriesData, isLoading: categoriesLoading } = useCategories();

    const menuFilters = useMemo(() => ({
        category: categoryParam || undefined,
        search: debouncedSearch || undefined,
        limit: 100, // Fetch more, but display limited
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
        setDisplayLimit(12); // Reset limit when changing category
        setSearchParams(prev => {
            const params = new URLSearchParams(prev);
            if (categoryId) params.set('category', categoryId);
            else params.delete('category');
            return params;
        });
    };

    // Infinite scroll observer
    useEffect(() => {
        const observer = new IntersectionObserver(
            entries => {
                if (entries[0].isIntersecting && !menuLoading) {
                    const totalItems = menuData?.data?.items?.length || 0;
                    if (displayLimit < totalItems) {
                        setDisplayLimit(prev => Math.min(prev + 12, totalItems));
                    }
                }
            },
            { threshold: 0.1 }
        );

        if (observerTarget.current) {
            observer.observe(observerTarget.current);
        }

        return () => observer.disconnect();
    }, [menuLoading, menuData?.data?.items?.length, displayLimit]);

    const displayedItems = menuData?.data?.items?.slice(0, displayLimit) || [];
    const hasMore = (menuData?.data?.items?.length || 0) > displayLimit;

    const handleLoadMore = useCallback(() => {
        setDisplayLimit(prev => Math.min(prev + 12, menuData?.data?.items?.length || 0));
    }, [menuData?.data?.items?.length]);

    return (
        <section id="menu" className="py-20 bg-gradient-to-b from-white via-gray-50 to-white min-h-screen relative">
            {/* Decorative elements */}
            <div className="absolute top-20 left-0 w-80 h-80 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-20 right-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl pointer-events-none" />
            
            <div className="container mx-auto px-6 text-center relative z-10">
                <AnimatedContent threshold={0.2}>
                    <motion.h2 
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-5xl font-heading text-secondary mb-12"
                    >
                        Our Menu
                    </motion.h2>
                </AnimatedContent>

                {/* Filters Section */}
                <div className="max-w-5xl mx-auto mb-16 flex flex-col md:flex-row gap-6 items-center justify-between">
                    {/* Search Bar with glassmorphism */}
                    <div className="relative w-full md:w-96 group">
                        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary transition-colors duration-300">
                            <Search size={20} />
                        </div>
                        <motion.input
                            type="text"
                            placeholder="Search dishes..."
                            value={searchValue}
                            onChange={(e) => setSearchValue(e.target.value)}
                            whileFocus={{ scale: 1.02 }}
                            className="cursor-pointer text-gray-500 w-full pl-12 pr-4 py-3 rounded-full border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-sm bg-white/50 backdrop-blur-sm focus:bg-white/80"
                        />
                    </div>

                    {/* Category Scroll with smooth animations */}
                    <div className="flex overflow-x-auto pb-4 md:pb-0 hide-scrollbar no-scrollbar gap-3 w-full justify-start md:justify-end">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleCategorySelect('')}
                            className={`cursor-pointer px-6 py-2 rounded-full whitespace-nowrap transition-all flex-shrink-0 font-medium ${!categoryParam
                                ? 'bg-gradient-to-r from-secondary to-secondary/80 text-white shadow-md'
                                : 'bg-white/50 backdrop-blur-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-gray-200'
                                }`}
                        >
                            All Categories
                        </motion.button>

                        {!categoriesLoading && categoriesData?.data?.categories?.map((cat) => (
                            <motion.button
                                key={cat._id}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleCategorySelect(cat._id)}
                                className={`px-6 py-2 rounded-full whitespace-nowrap transition-all flex-shrink-0 font-medium ${categoryParam === cat._id
                                    ? 'bg-gradient-to-r from-secondary to-secondary/80 cursor-pointer text-white shadow-md'
                                    : 'bg-white/50 backdrop-blur-sm cursor-pointer text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-gray-200'
                                    }`}
                            >
                                {cat.name}
                            </motion.button>
                        ))}
                    </div>
                </div>

                {/* Loading State */}
                {menuLoading && fetchStatus !== 'idle' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <motion.div 
                                key={i} 
                                animate={{ opacity: [0.5, 1, 0.5] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="animate-pulse bg-gradient-to-br from-gray-200 to-gray-100 rounded-2xl h-96"
                            />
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

                {!menuLoading && !isError && menuData && (
                    <>
                        <motion.div 
                            layout
                            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-left"
                        >
                            {displayedItems.map((item, index) => (
                                <motion.div
                                    key={item._id}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.4, delay: index * 0.05 }}
                                    viewport={{ once: false }}
                                >
                                    <MenuCard item={item} index={index} />
                                </motion.div>
                            ))}
                        </motion.div>

                        {/* Infinite scroll trigger or Load More button */}
                        <div ref={observerTarget} className="py-12">
                            {hasMore && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.4 }}
                                    viewport={{ once: false }}
                                >
                                    <Button 
                                        onClick={handleLoadMore}
                                        disabled={menuLoading}
                                        className="mx-auto px-8 py-3 bg-gradient-to-r from-secondary to-secondary/80 hover:from-secondary/90 hover:to-secondary/70 text-white rounded-full font-semibold flex items-center gap-2 shadow-lg hover:shadow-xl transition-all duration-300"
                                    >
                                        <span>Load More Dishes</span>
                                        <ChevronDown size={20} className="animate-bounce" />
                                    </Button>
                                </motion.div>
                            )}
                            {!hasMore && displayedItems.length > 0 && (
                                <motion.p 
                                    initial={{ opacity: 0 }}
                                    whileInView={{ opacity: 1 }}
                                    className="text-gray-400 text-sm mt-8"
                                >
                                    Showing all {displayedItems.length} dishes
                                </motion.p>
                            )}
                        </div>
                    </>
                )}
            </div>
        </section>
    );
}
