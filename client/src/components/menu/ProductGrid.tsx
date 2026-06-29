import React from 'react';
import { motion } from 'framer-motion';
import { IMenuItem } from '@/types/menu';
import { ProductCard } from './ProductCard';
import { CartItem } from '@/types/order';

interface ProductGridProps {
  items: IMenuItem[];
  cartItems?: CartItem[];
}

export const ProductGrid: React.FC<ProductGridProps> = ({ items, cartItems = [] }) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4 },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="mx-auto w-full max-w-[1600px] grid grid-cols-1 md:grid-cols-[repeat(auto-fit,minmax(320px,1fr))] lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6"
    >
      {items.map((item) => (
        <motion.div key={item._id} variants={itemVariants}>
          <ProductCard item={item} cartItems={cartItems} />
        </motion.div>
      ))}
    </motion.div>
  );
};
