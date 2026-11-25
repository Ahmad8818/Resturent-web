import React, { useState, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Heart, Clock, Star, Leaf, Flame } from 'lucide-react';
import { IMenuItem } from '@/types/menu';
import { useCart } from '@/hooks/useCart';
import { ProductDrawer } from './ProductDrawer';
import { ProductImagePlaceholder } from './ProductImagePlaceholder';
import { CartItem } from '@/types/order';

interface ProductCardProps {
  item: IMenuItem;
  cartItems?: CartItem[];
}

export const ProductCard: React.FC<ProductCardProps> = ({ item, cartItems = [] }) => {
  const { addItem, updateQuantity, removeItem } = useCart();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);

  // Find item in cart
  const cartItem = useMemo(
    () => cartItems.find(ci => ci.id === item._id),
    [cartItems, item._id]
  );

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

  const handleIncreaseQuantity = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (cartItem) {
      updateQuantity(item._id, 1);
    }
  }, [item._id, cartItem, updateQuantity]);

  const handleDecreaseQuantity = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (cartItem) {
      if (cartItem.quantity > 1) {
        updateQuantity(item._id, -1);
      } else {
        removeItem(item._id);
      }
    }
  }, [item._id, cartItem, updateQuantity, removeItem]);

  const handleToggleFavorite = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFavorited(!isFavorited);
  }, [isFavorited]);

  const discountPercent = item.dealPrice && item.price > item.dealPrice
    ? Math.round(((item.price - item.dealPrice) / item.price) * 100)
    : 0;

  return (
    <>
      <motion.div
        whileHover={{ y: -4 }}
        onClick={() => setIsDrawerOpen(true)}
        className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer h-full flex flex-col"
      >
        {/* Image Container */}
        <div className="relative h-48 bg-gray-100 overflow-hidden group">
          {item.image?.url ? (
            <motion.img
              src={item.image.url}
              alt={item.name}
              className="w-full h-full object-cover"
              whileHover={{ scale: 1.08 }}
              transition={{ duration: 0.4 }}
            />
          ) : (
            <ProductImagePlaceholder name={item.name} />
          )}

          {/* Discount Badge */}
          {discountPercent > 0 && (
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="absolute top-3 right-3 bg-red-500 text-white px-2.5 py-1 rounded-lg text-xs font-bold shadow-lg"
            >
              -{discountPercent}%
            </motion.div>
          )}

          {/* Favorite Button */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleToggleFavorite}
            className="absolute top-3 left-3 bg-white rounded-full p-2.5 shadow-md hover:shadow-lg transition-all"
            aria-label="Add to favorites"
          >
            <Heart
              size={18}
              className={isFavorited ? 'fill-red-500 text-red-500' : 'text-gray-400'}
            />
          </motion.button>

          {/* Category Badge */}
          <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-semibold text-gray-700">
            {typeof item.category === 'string' ? item.category : item.category?.name || 'Menu'}
          </div>

          {/* Veg/Non-Veg Badge */}
          <div className="absolute bottom-3 right-3">
            {item.isVegetarian ? (
              <div className="bg-green-100 border-2 border-green-500 rounded-full p-1.5" aria-label="Vegetarian">
                <Leaf size={14} className="text-green-600" />
              </div>
            ) : (
              <div className="bg-red-100 border-2 border-red-500 rounded-full p-1.5" aria-label="Non-vegetarian">
                <Flame size={14} className="text-red-600" />
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-4 flex flex-col">
          {/* Name & Description */}
          <h3 className="font-bold text-gray-900 text-sm line-clamp-2 mb-1">{item.name}</h3>
          <p className="text-gray-600 text-xs line-clamp-2 mb-3">{item.description}</p>

          {/* Meta Info */}
          <div className="flex items-center gap-3 mb-3 text-xs text-gray-600 flex-wrap">
            <div className="flex items-center gap-1">
              <Star size={14} className="fill-amber-500 text-amber-500" />
              <span className="font-semibold">{(item.averageRating || 0).toFixed(1)}</span>
            </div>
            {item.preparationTime && (
              <div className="flex items-center gap-1">
                <Clock size={14} />
                <span>{item.preparationTime}m</span>
              </div>
            )}
          </div>

          {/* Price */}
          <div className="flex items-center gap-2 mb-4">
            <span className="text-lg font-bold text-gray-900">
              ₨{(item.dealPrice || item.price).toFixed(0)}
            </span>
            {item.dealPrice && item.price > item.dealPrice && (
              <span className="text-xs text-gray-400 line-through">₨{item.price.toFixed(0)}</span>
            )}
          </div>

          {/* Add to Cart / Quantity Selector */}
          {cartItem ? (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg p-2">
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={handleDecreaseQuantity}
                className="flex-1 bg-amber-500 text-white font-bold text-sm py-1.5 rounded-md hover:bg-amber-600 transition-colors"
              >
                −
              </motion.button>
              <span className="flex-1 text-center font-bold text-gray-900">{cartItem.quantity}</span>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={handleIncreaseQuantity}
                disabled={!item.isAvailable || (item.maxAvailable !== undefined && cartItem.quantity >= item.maxAvailable)}
                className="flex-1 bg-amber-500 text-white font-bold text-sm py-1.5 rounded-md hover:bg-amber-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                +
              </motion.button>
            </div>
          ) : (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleAddToCart}
              className="w-full bg-amber-500 text-white font-semibold py-2.5 rounded-lg hover:bg-amber-600 transition-colors"
              disabled={!item.isAvailable || (item.maxAvailable !== undefined && item.maxAvailable <= 0)}
            >
              {item.isAvailable && (item.maxAvailable === undefined || item.maxAvailable > 0) ? 'Add to Cart' : 'Unavailable'}
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* Product Drawer */}
      <ProductDrawer
        item={item}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        cartItem={cartItem}
      />
    </>
  );
};
