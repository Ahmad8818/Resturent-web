import React from 'react';
import { motion } from 'framer-motion';
import { IMenuItem } from '@/types/menu';
import { PopularCard } from './PopularCard';
import { ProductCardSkeleton } from './ProductCardSkeleton';

interface PopularSectionProps {
  items: IMenuItem[];
  loading?: boolean;
}

export const PopularSection: React.FC<PopularSectionProps> = ({ items, loading = false }) => {
  if (loading) {
    return (
      <div>
        <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">🔥 Popular Picks</h3>
        <div className="flex gap-4 overflow-x-auto pb-4">
          {[...Array(4)].map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-4">
        <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">🔥 Popular Picks</h3>
        <p className="text-gray-600 text-sm">Most ordered today</p>
      </div>

      <div
        className="flex gap-4 overflow-x-auto pb-4 scroll-smooth hide-scrollbar"
        style={{
          scrollBehavior: 'smooth',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {items.map((item, index) => (
          <motion.div
            key={item._id}
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1 }}
            className="shrink-0"
          >
            <PopularCard item={item} />
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};
