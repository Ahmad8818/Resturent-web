import React, { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Star, Clock, Leaf, Flame } from 'lucide-react';
import { IMenuItem } from '@/types/menu';
import { CartItem } from '@/types/order';
import { useCart } from '@/hooks/useCart';
import { ProductImagePlaceholder } from './ProductImagePlaceholder';

interface ProductDrawerProps {
  item: IMenuItem;
  isOpen: boolean;
  onClose: () => void;
  cartItem?: CartItem;
}

export const ProductDrawer: React.FC<ProductDrawerProps> = ({
  item,
  isOpen,
  onClose,
  cartItem,
}) => {
  const { addItem, updateQuantity, removeItem } = useCart();
  const [quantity, setQuantity] = useState(cartItem?.quantity || 1);
  const [specialInstructions, setSpecialInstructions] = useState('');

  const handleAddToCart = useCallback(async () => {
    if (cartItem) {
      // Update quantity if already in cart
      const quantityDiff = quantity - cartItem.quantity;
      if (quantityDiff > 0) {
        const updated = await updateQuantity(item._id, quantityDiff);
        if (!updated) return;
      } else if (quantityDiff < 0) {
        await updateQuantity(item._id, quantityDiff);
      }
    } else {
      // Add new item to cart
      const added = await addItem({
        id: item._id,
        name: item.name,
        price: item.dealPrice || item.price,
        image: item.image?.url,
        maxAvailable: item.maxAvailable,
        ...(item.dealId ? { isDeal: true, dealId: item.dealId, productId: item.dealId } : {}),
      });
      if (!added) return;
      // Set to 1 since addItem adds 1
      setQuantity(1);
    }
    onClose();
  }, [item, quantity, cartItem, addItem, updateQuantity, onClose]);

  const handleRemoveFromCart = useCallback(() => {
    if (cartItem) {
      removeItem(item._id);
      onClose();
    }
  }, [item._id, cartItem, removeItem, onClose]);

  const handleIncreaseQuantity = useCallback(() => {
    if (item.maxAvailable !== undefined && quantity >= item.maxAvailable) return;
    setQuantity(q => q + 1);
  }, [item.maxAvailable, quantity]);

  const handleDecreaseQuantity = useCallback(() => {
    if (quantity > 1) {
      setQuantity(q => q - 1);
    }
  }, [quantity]);

  const totalPrice = (item.dealPrice || item.price) * quantity;
  const discountPercent = item.dealPrice && item.price > item.dealPrice
    ? Math.round(((item.price - item.dealPrice) / item.price) * 100)
    : 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="fixed right-0 top-0 h-full max-w-md bg-white shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Close Button */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="absolute top-4 left-4 bg-gray-100 hover:bg-gray-200 rounded-full p-2 z-10 transition-colors"
              aria-label="Close drawer"
            >
              <X size={24} className="text-gray-700" />
            </motion.button>

            {/* Scrollable Content */}
            <div className="overflow-y-auto flex-1">
              {/* Product Image */}
              <div className="relative h-64 bg-gray-100 overflow-hidden">
                {item.image?.url ? (
                  <img
                    src={item.image.url}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ProductImagePlaceholder name={item.name} />
                )}

                {/* Discount Badge */}
                {discountPercent > 0 && (
                  <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-lg text-sm font-bold">
                    -{discountPercent}%
                  </div>
                )}

                {/* Veg/Non-Veg Badge */}
                <div className="absolute bottom-4 right-4">
                  {item.isVegetarian ? (
                    <div className="bg-green-100 border-2 border-green-500 rounded-full p-2">
                      <Leaf size={16} className="text-green-600" />
                    </div>
                  ) : (
                    <div className="bg-red-100 border-2 border-red-500 rounded-full p-2">
                      <Flame size={16} className="text-red-600" />
                    </div>
                  )}
                </div>
              </div>

              {/* Product Info */}
              <div className="p-6">
                {/* Name & Rating */}
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{item.name}</h2>

                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-1">
                    <Star size={18} className="fill-amber-500 text-amber-500" />
                    <span className="font-semibold text-gray-900">
                      {(item.averageRating || 0).toFixed(1)}
                    </span>
                    <span className="text-sm text-gray-600">
                      ({item.ratingsQuantity || 0} reviews)
                    </span>
                  </div>
                  {item.preparationTime && (
                    <div className="flex items-center gap-1 text-gray-600 text-sm">
                      <Clock size={16} />
                      <span>{item.preparationTime} min</span>
                    </div>
                  )}
                </div>

                {/* Description */}
                <p className="text-gray-600 text-sm mb-4 leading-relaxed">{item.description}</p>

                {/* Price */}
                <div className="flex items-center gap-3 mb-6">
                  <span className="text-3xl font-bold text-gray-900">
                    ₨{(item.dealPrice || item.price).toFixed(0)}
                  </span>
                  {item.dealPrice && item.price > item.dealPrice && (
                    <span className="text-xl text-gray-400 line-through">
                      ₨{item.price.toFixed(0)}
                    </span>
                  )}
                </div>

                {/* Ingredients */}
                {item.ingredients && item.ingredients.length > 0 && (
                  <div className="mb-6">
                    <h3 className="font-semibold text-gray-900 mb-2 text-sm">Ingredients</h3>
                    <div className="flex flex-wrap gap-2">
                      {item.ingredients.map((ingredient, idx) => (
                        <span
                          key={idx}
                          className="text-xs bg-gray-100 text-gray-700 px-3 py-1 rounded-full"
                        >
                          {ingredient}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Special Instructions */}
                <div className="mb-6">
                  <label className="block font-semibold text-gray-900 mb-2 text-sm">
                    Special Instructions (Optional)
                  </label>
                  <textarea
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    placeholder="E.g., Extra spicy, no onions..."
                    className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                    rows={3}
                  />
                </div>

                {/* Quantity Selector */}
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 mb-2 text-sm">Quantity</h3>
                  <div className="flex items-center gap-3 bg-gray-100 p-2 rounded-lg w-fit">
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={handleDecreaseQuantity}
                      className="bg-white hover:bg-gray-200 text-gray-900 font-bold text-lg px-4 py-2 rounded-md transition-colors"
                      disabled={quantity <= 1}
                    >
                      <Minus size={18} />
                    </motion.button>
                    <span className="text-xl font-bold text-gray-900 min-w-12 text-center">
                      {quantity}
                    </span>
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={handleIncreaseQuantity}
                      className="bg-white hover:bg-gray-200 text-gray-900 font-bold text-lg px-4 py-2 rounded-md transition-colors"
                      disabled={
                        item.maxAvailable !== undefined && quantity >= item.maxAvailable
                      }
                    >
                      <Plus size={18} />
                    </motion.button>
                  </div>
                </div>

                {/* Total Price */}
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-gray-900">Total Price:</span>
                    <span className="text-2xl font-bold text-amber-600">₨{totalPrice.toFixed(0)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="border-t border-gray-200 p-6 space-y-3">
              {cartItem ? (
                <>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleAddToCart}
                    disabled={!item.isAvailable || (item.maxAvailable !== undefined && item.maxAvailable <= 0)}
                    className="w-full bg-amber-500 text-white font-bold py-3 rounded-lg hover:bg-amber-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Update Cart
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleRemoveFromCart}
                    className="w-full bg-red-50 text-red-600 font-bold py-3 rounded-lg hover:bg-red-100 transition-colors border border-red-200"
                  >
                    Remove from Cart
                  </motion.button>
                </>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddToCart}
                  disabled={!item.isAvailable || (item.maxAvailable !== undefined && item.maxAvailable <= 0)}
                  className="w-full bg-amber-500 text-white font-bold py-3 rounded-lg hover:bg-amber-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {!item.isAvailable || (item.maxAvailable !== undefined && item.maxAvailable <= 0) ? 'Unavailable' : `Add to Cart - ₨${totalPrice.toFixed(0)}`}
                </motion.button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
