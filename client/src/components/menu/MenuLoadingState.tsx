import React from 'react';
import { motion } from 'framer-motion';
import { CategorySkeleton } from './CategorySkeleton';

export const MenuLoadingState: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#FAFAFA] pt-24 px-4 md:px-6 lg:px-8">
      {/* Search Bar Skeleton */}
      <motion.div
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="w-full h-14 bg-gray-200 rounded-2xl mb-8"
      />

      {/* Category Tabs Skeleton */}
      <div className="flex gap-2 md:gap-3 overflow-hidden mb-12">
        {[...Array(5)].map((_, i) => (
          <CategorySkeleton key={i} />
        ))}
      </div>

      {/* Popular Section Skeleton */}
      <div className="mb-16">
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="h-8 bg-gray-200 rounded mb-6 w-40"
        />
        <div className="flex gap-4 overflow-hidden">
          {[...Array(4)].map((_, i) => (
            <motion.div
              key={i}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-56 h-80 bg-gray-200 rounded-2xl shrink-0"
            />
          ))}
        </div>
      </div>

      {/* Product Grid Skeleton */}
      <div>
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="h-8 bg-gray-200 rounded mb-6 w-32"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity, delay: i * 0.05 }}
              className="h-80 bg-gray-200 rounded-2xl"
            />
          ))}
        </div>
      </div>
    </div>
  );
};
