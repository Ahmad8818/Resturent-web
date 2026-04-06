import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';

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
    const debouncedSearch = useDebounce(searchValue, 500);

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

                {!menuLoading && !isError && menuData && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
                        {menuData.data.items.map((item, index) => (
                            <MenuCard key={item._id} item={item} index={index} />
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
