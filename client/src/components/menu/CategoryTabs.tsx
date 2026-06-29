import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { ICategory } from '@/types/menu';
import { CategorySkeleton } from './CategorySkeleton';

interface CategoryTabsProps {
  categories: ICategory[];
  selectedCategory: string | null;
  onSelectCategory: (categoryId: string | null) => void;
  loading?: boolean;
  compact?: boolean;
}

export const CategoryTabs: React.FC<CategoryTabsProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  loading = false,
  compact = false,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  if (loading) {
    return (
      <div className="flex gap-2 md:gap-3 overflow-x-auto pb-2 hide-scrollbar">
        {[...Array(5)].map((_, i) => (
          <CategorySkeleton key={i} compact={compact} />
        ))}
      </div>
    );
  }

  return (
    <div
      ref={scrollContainerRef}
      className="flex gap-2 md:gap-3 overflow-x-auto pb-2 scroll-smooth hide-scrollbar"
      style={{
        scrollBehavior: 'smooth',
        WebkitOverflowScrolling: 'touch',
      }}
    >
      {/* All Categories Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => onSelectCategory(null)}
        className={`shrink-0 px-4 py-2 rounded-full font-semibold text-sm transition-all duration-300 whitespace-nowrap ${
          selectedCategory === null
            ? 'bg-amber-500 text-white shadow-lg'
            : 'bg-white text-gray-700 border-2 border-gray-200 hover:border-amber-500'
        }`}
      >
        All
      </motion.button>

      {/* Category Pills */}
      {categories.map((category) => (
        <motion.button
          key={category._id}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelectCategory(category._id)}
          className={`shrink-0 px-4 py-2 rounded-full font-semibold text-sm transition-all duration-300 whitespace-nowrap flex items-center gap-2 ${
            selectedCategory === category._id
              ? 'bg-amber-500 text-white shadow-lg'
              : 'bg-white text-gray-700 border-2 border-gray-200 hover:border-amber-500'
          }`}
        >
          {category.image?.url && (
            <img
              src={category.image.url}
              alt={category.name}
              className="w-4 h-4 rounded-full object-cover"
            />
          )}
          <span>{category.name}</span>
        </motion.button>
      ))}
    </div>
  );
};
