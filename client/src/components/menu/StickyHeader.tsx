import React from 'react';
import { motion } from 'framer-motion';
import { MenuSearchBar } from './MenuSearchBar';
import { CategoryTabs } from './CategoryTabs';
import { ICategory } from '@/types/menu';

interface StickyHeaderProps {
  isSticky: boolean;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: string | null;
  categories: ICategory[];
  onCategorySelect: (categoryId: string | null) => void;
  categoriesLoading: boolean;
}

export const StickyHeader: React.FC<StickyHeaderProps> = ({
  isSticky,
  searchQuery,
  onSearchChange,
  selectedCategory,
  categories,
  onCategorySelect,
  categoriesLoading,
}) => {
  return (
    <>
      {/* Sticky Header Container */}
      <motion.div
        initial={{ y: 0 }}
        animate={{ y: 0 }}
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isSticky
            ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-200'
            : 'bg-transparent'
        }`}
      >
        <div className={`transition-all duration-300 overflow-hidden ${isSticky ? 'max-h-48' : 'max-h-0'}`}>
          <div className="px-4 md:px-6 lg:px-8 py-3 md:py-4">
            <div className="space-y-3">
              {/* Search Bar in Sticky Header */}
              <MenuSearchBar
                value={searchQuery}
                onChange={onSearchChange}
                placeholder="Search..."
              />

              {/* Category Tabs in Sticky Header */}
              <CategoryTabs
                categories={categories}
                selectedCategory={selectedCategory}
                onSelectCategory={onCategorySelect}
                loading={categoriesLoading}
                compact={true}
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Placeholder space for sticky header */}
      {isSticky && <div className="h-20 md:h-24" />}
    </>
  );
};
