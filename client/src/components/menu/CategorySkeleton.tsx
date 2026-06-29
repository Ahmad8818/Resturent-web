import React from 'react';
import { motion } from 'framer-motion';

interface CategorySkeletonProps {
  compact?: boolean;
}

export const CategorySkeleton: React.FC<CategorySkeletonProps> = ({ compact = false }) => {
  return (
    <motion.div
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 2, repeat: Infinity }}
      className={`shrink-0 bg-gray-200 rounded-full ${
        compact ? 'px-3 py-1.5' : 'px-4 py-2'
      }`}
      style={{ minWidth: '80px', height: compact ? '28px' : '36px' }}
    />
  );
};
