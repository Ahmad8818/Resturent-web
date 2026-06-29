import React from 'react';
import { motion } from 'framer-motion';

export const ProductCardSkeleton: React.FC = () => {
  return (
    <motion.div
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 2, repeat: Infinity }}
      className="w-56 bg-gray-200 rounded-2xl overflow-hidden shrink-0"
      style={{ height: '340px' }}
    />
  );
};
