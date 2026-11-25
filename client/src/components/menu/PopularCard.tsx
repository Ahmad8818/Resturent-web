import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Clock, Star } from 'lucide-react';
import { IMenuItem } from '@/types/menu';
import { useCart } from '@/hooks/useCart';
import { ProductDrawer } from './ProductDrawer';
import { ProductImagePlaceholder } from './ProductImagePlaceholder';

interface PopularCardProps {
  item: IMenuItem;
}

export const PopularCard: React.FC<PopularCardProps> = ({ item }) => {
  const { addItem } = useCart();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  // const [isFavorited, setIsFavorited] = useState(false);

  const handleAddToCart = useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation();
    await addItem({
      id: item._id,
      name: item.name,
      price: item.dealPrice || item.price,
      image: item.image?.url,
      maxAvailable: item.maxAvailable,
      ...(item.dealId ? { isDeal: true, dealId: item.dealId, productId: item.dealId } : {}),
    });
  }, [item, addItem]);

  // const handleToggleFavorite = useCallback((e: React.MouseEvent) => {
  //   e.stopPropagation();
  //   setIsFavorited(!isFavorited);
  // }, [isFavorited]);

  return (
    <>
      <motion.div
        whileHover={{ y: -8 }}
        onClick={() => setIsDrawerOpen(true)}
        className="w-56 bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col"
      >
        {/* Image Container */}
        <div className="relative h-44 bg-gray-100 overflow-hidden">
          {item.image?.url ? (
            <motion.img
              src={item.image.url}
              alt={item.name}
              className="w-full h-full object-cover"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.3 }}
            />
          ) : (
            <ProductImagePlaceholder name={item.name} />
          )}

          {/* Discount Badge */}
          {item.dealPrice && item.price > item.dealPrice && (
            <div className="absolute top-3 right-3 bg-red-500 text-white px-2 py-1 rounded-lg text-xs font-bold">
              -{Math.round(((item.price - item.dealPrice) / item.price) * 100)}%
            </div>
          )}

          {/* Favorite Button */}
          {/* <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleToggleFavorite}
            className="absolute top-3 left-3 bg-white rounded-full p-2 shadow-md hover:shadow-lg transition-all"
          > */}
            {/* <Heart
              size={20}
              className={isFavorited ? 'fill-red-500 text-red-500' : 'text-gray-400'}
            /> */}
          {/* </motion.button> */}
        </div>

        {/* Content */}
        <div className="flex-1 p-4 flex flex-col">
          <h4 className="font-bold text-gray-900 text-sm line-clamp-2 mb-2">{item.name}</h4>

          {/* Rating and Time */}
          <div className="flex items-center gap-2 mb-3 text-xs text-gray-600">
            <div className="flex items-center gap-1">
              <Star size={14} className="fill-amber-500 text-amber-500" />
              <span className="font-semibold">{(item.averageRating || 0).toFixed(1)}</span>
              <span>({item.ratingsQuantity || 0})</span>
            </div>
            {item.preparationTime && (
              <div className="flex items-center gap-1 ml-auto">
                <Clock size={14} />
                <span>{item.preparationTime} min</span>
              </div>
            )}
          </div>

          {/* Price */}
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg font-bold text-gray-900">
              ₨{(item.dealPrice || item.price).toFixed(2)}
            </span>
            {item.dealPrice && item.price > item.dealPrice && (
              <span className="text-sm text-gray-400 line-through">₨{item.price.toFixed(2)}</span>
            )}
          </div>

          {/* Add to Cart Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAddToCart}
            disabled={!item.isAvailable || (item.maxAvailable !== undefined && item.maxAvailable <= 0)}
            className="mt-auto bg-amber-500 text-white font-semibold py-2 rounded-lg hover:bg-amber-600 transition-colors w-full"
          >
            {item.isAvailable && (item.maxAvailable === undefined || item.maxAvailable > 0) ? 'Add to Cart' : 'Unavailable'}
          </motion.button>
        </div>
      </motion.div>

      {/* Product Drawer */}
      <ProductDrawer
        item={item}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />
    </>
  );
};
