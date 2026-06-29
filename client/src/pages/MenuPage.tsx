import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useMenuInfinite, useCategories, useFeaturedMenu } from '@/hooks/useMenu';
import { useDebounce } from '../hooks/useDebounce';
import { MenuSearchBar } from '../components/menu/MenuSearchBar';
import { StickyHeader } from '../components/menu/StickyHeader';
import { CategoryTabs } from '../components/menu/CategoryTabs';
import { PopularSection } from '../components/menu/PopularSection';
import { ProductGrid } from '../components/menu/ProductGrid';
import { FloatingCart } from '../components/menu/FloatingCart';
import { EmptyState } from '../components/menu/EmptyState';
import { ErrorState } from '../components/menu/ErrorState';
import { MenuLoadingState } from '../components/menu/MenuLoadingState';
import { useCart } from '../hooks/useCart';

export function MenuPage() {
  const { items: cartItems } = useCart();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isSticky, setIsSticky] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);
  
  const debouncedSearch = useDebounce(searchQuery, 300);

  // Fetch categories
  const { data: categoriesData, isLoading: categoriesLoading } = useCategories();
  const categories = useMemo(() => categoriesData?.data?.categories || [], [categoriesData]);

  // Build filters for menu
  const menuFilters = useMemo(() => ({
    category: selectedCategory || undefined,
    search: debouncedSearch || undefined,
    limit: 12,
  }), [selectedCategory, debouncedSearch]);

  // Infinite menu pages
  const {
    data: menuData,
    isLoading: menuLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetching,
  } = useMenuInfinite(menuFilters);

  const items = useMemo(
    () => menuData?.pages.flatMap(page => page.data.items) || [],
    [menuData],
  );

  const featuredMenu = useFeaturedMenu();
  const popularItems = useMemo(() => {
    if (selectedCategory || searchQuery) return [];
    return featuredMenu.data?.data?.items?.slice(0, 8) || [];
  }, [featuredMenu.data, selectedCategory, searchQuery]);

  // Handle scroll for sticky header
  useEffect(() => {
    const handleScroll = () => {
      if (mainRef.current) {
        setIsSticky(window.scrollY > 100);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleCategorySelect = useCallback((categoryId: string | null) => {
    setSelectedCategory(categoryId === selectedCategory ? null : categoryId);
  }, [selectedCategory]);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory(null);
  }, []);

  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!loadMoreRef.current || !hasNextPage || isFetchingNextPage) return;

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasNextPage) {
          fetchNextPage();
        }
      },
      {
        root: null,
        rootMargin: '240px',
        threshold: 0.1,
      }
    );

    observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  // Show loading state
  if (menuLoading && items.length === 0) {
    return <MenuLoadingState />;
  }

  // Show error state
  if (isError) {
    return <ErrorState error={error} onRetry={() => window.location.reload()} />;
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      {/* Sticky Header */}
      <StickyHeader
        isSticky={isSticky}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        selectedCategory={selectedCategory}
        categories={categories}
        onCategorySelect={handleCategorySelect}
        categoriesLoading={categoriesLoading}
      />

      {/* Main Content */}
      <main ref={mainRef} className="pt-15">
        {/* Hero Search Bar */}
        <div className="px-4 md:px-6 lg:px-8 py-6 md:py-8">
          <MenuSearchBar
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search your favorite food..."
          />
        </div>

        <div className="px-4 md:px-6 lg:px-8">
          {/* Category Tabs */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <CategoryTabs
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={handleCategorySelect}
              loading={categoriesLoading}
            />
          </motion.div>

          {/* Popular Section */}
          {!selectedCategory && !searchQuery && popularItems.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
              className="mt-12 md:mt-16"
            >
              <PopularSection items={popularItems} />
            </motion.div>
          )}

          {/* All Menu / Filtered Results */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: selectedCategory || searchQuery ? 0.1 : 0.3 }}
            className={`${!selectedCategory && !searchQuery && popularItems.length > 0 ? 'mt-12 md:mt-16' : 'mt-8'}`}
          >
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
              {selectedCategory
                ? categories.find(c => c._id === selectedCategory)?.name || 'Menu'
                : searchQuery
                  ? `Results for "${searchQuery}"`
                  : 'All Menu'}
            </h2>

            {items.length === 0 ? (
              <EmptyState
                hasActiveFilters={!!selectedCategory || !!searchQuery}
                onResetFilters={handleResetFilters}
              />
            ) : (
              <>
                <ProductGrid items={items} cartItems={cartItems} />

                {isFetchingNextPage ? (
                  <div className="grid grid-cols-1 md:grid-cols-[repeat(auto-fit,minmax(320px,1fr))] lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 mt-6">
                    {[...Array(4)].map((_, index) => (
                      <div key={index} className="h-80 bg-gray-200 rounded-2xl animate-pulse" />
                    ))}
                  </div>
                ) : null}

                {!hasNextPage && !isFetching && items.length > 0 ? (
                  <div className="mt-8 text-center text-sm text-gray-500">You've reached the end of the menu.</div>
                ) : null}

                <div ref={loadMoreRef} className="h-1" />
              </>
            )}
          </motion.div>
        </div>

        {/* Bottom spacing for floating cart */}
        <div className="h-20" />
      </main>

      {/* Floating Cart */}
      {cartItems.length > 0 && <FloatingCart items={cartItems} />}
    </div>
  );
}
