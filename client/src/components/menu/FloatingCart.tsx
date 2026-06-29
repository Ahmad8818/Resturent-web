// import React from 'react';
// import { motion } from 'framer-motion';
// import { ShoppingCart, ArrowRight } from 'lucide-react';
// import { useNavigate } from 'react-router-dom';
// import { CartItem } from '@/types/order';
// import { useCartStore } from '@/stores/useCartStore';

// interface FloatingCartProps {
//   items: CartItem[];
// }

// export const FloatingCart: React.FC<FloatingCartProps> = ({ items }) => {
//   const navigate = useNavigate();
//   const { calculatePricing } = useCartStore();
//   const pricing = calculatePricing();

//   const handleCheckout = () => {
//     navigate('/checkout');
//   };

//   const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//       exit={{ opacity: 0, y: 20 }}
//       transition={{ type: 'spring', damping: 25, stiffness: 400 }}
//       className="fixed bottom-0 left-0 right-0 z-40 px-4 py-4"
//     >
//       <motion.button
//         whileHover={{ scale: 1.02 }}
//         whileTap={{ scale: 0.98 }}
//         onClick={handleCheckout}
//         className="mx-auto w-full max-w-md bg-white/95 backdrop-blur-md border border-amber-200 rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300 px-6 py-4 flex items-center justify-between"
//       >
//         {/* Left: Cart Icon & Count */}
//         <div className="flex items-center gap-3">
//           <div className="relative">
//             <ShoppingCart size={24} className="text-amber-600" />
//             <motion.span
//               initial={{ scale: 0 }}
//               animate={{ scale: 1 }}
//               className="absolute -top-2 -right-2 bg-amber-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center"
//             >
//               {totalItems}
//             </motion.span>
//           </div>
//           <div className="text-left">
//             <div className="text-xs text-gray-600 font-medium">Cart</div>
//             <div className="text-sm font-bold text-gray-900">{totalItems} items</div>
//           </div>
//         </div>

//         {/* Right: Price & Arrow */}
//         <div className="flex items-center gap-3">
//           <div className="text-right">
//             <div className="text-xs text-gray-600 font-medium">Subtotal</div>
//             <div className="text-lg font-bold text-amber-600">₨{pricing.subtotal.toFixed(0)}</div>
//           </div>
//           <motion.div
//             whileHover={{ x: 4 }}
//             transition={{ type: 'spring', stiffness: 400 }}
//           >
//             <ArrowRight size={20} className="text-amber-600" />
//           </motion.div>
//         </div>
//       </motion.button>
//     </motion.div>
//   );
// };


import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CartItem } from '@/types/order';
import { useCartStore } from '@/stores/useCartStore';

interface FloatingCartProps {
  items: CartItem[];
}

export const FloatingCart: React.FC<FloatingCartProps> = ({ items }) => {
  const navigate = useNavigate();
  const { calculatePricing } = useCartStore();
  const pricing = calculatePricing();
  
  const isDraggingRef = useRef(false);
  const dragConstraintsRef = useRef<HTMLDivElement>(null);

  const handleCheckout = () => {
    if (isDraggingRef.current) return;
    navigate('/checkout');
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      {/* CRITICAL FIX: Explicit viewport containment grid.
        - `top-24` safely keeps the container bounds BELOW your sticky navbar.
        - `z-40` ensures it interacts nicely with other screen layouts but stays accessible.
      */}
      <div 
        ref={dragConstraintsRef} 
        className="fixed inset-0 pointer-events-none z-40 p-4 top-24 bottom-6 right-6 left-4 md:p-8"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.85, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 40 }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
          drag
          /* Strict elasticity setup to stop the cart from drifting past the navbar container */
          dragElastic={0.1}
          dragMomentum={true}
          dragConstraints={dragConstraintsRef}
          onDragStart={() => {
            isDraggingRef.current = true;
          }}
          onDragEnd={(_, info) => {
            const dragDistance = Math.sqrt(Math.pow(info.offset.x, 2) + Math.pow(info.offset.y, 2));
            
            if (dragDistance < 5) {
              isDraggingRef.current = false;
            } else {
              setTimeout(() => {
                isDraggingRef.current = false;
              }, 50);
            }
          }}
          whileDrag={{ scale: 1.05, cursor: 'grabbing' }}
          className="absolute bottom-0 right-0 pointer-events-auto cursor-grab touch-none select-none"
        >
          <motion.button
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleCheckout}
            className="
              bg-amber-100 backdrop-blur-md border border-amber-200/80 shadow-xl shadow-amber-900/5 
              hover:shadow-2xl hover:shadow-amber-900/10 hover:border-amber-300 transition-shadow duration-300
              
              /* Mobile Viewport Configuration (Circular Dynamic Mini Badge) */
              w-14 h-14 rounded-full flex items-center justify-center p-0
              
              /* Desktop Viewport Configuration (SaaS Full Panel) */
              md:w-auto md:h-auto md:rounded-2xl md:px-5 md:py-3.5 md:flex md:items-center md:gap-6
            "
          >
            {/* Left/Center Side: Icon and Count Engine */}
            <div className="flex items-center gap-3">
              <div className="relative flex items-center justify-center">
                <ShoppingCart className="w-6 h-6 text-amber-600 md:w-5 md:h-5" />
                
                {/* Micro-animated Counter Notification */}
                <motion.span
                  key={totalItems}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', damping: 12, stiffness: 400 }}
                  className="
                    absolute bg-amber-500 text-white font-bold rounded-full flex items-center justify-center text-[10px]
                    /* Mobile placement adjustments */
                    -top-2.5 -right-2.5 w-5 h-5 border-2 border-white
                    /* Desktop placement adaptive overrides */
                    md:-top-2 md:-right-2 md:w-4 md:h-4 md:border-0 md:text-[11px]
                  "
                >
                  {totalItems}
                </motion.span>
              </div>

              {/* Subtext hidden completely on mobile layouts */}
              <div className="hidden md:block text-left">
                <span className="block text-[10px] uppercase tracking-wider text-gray-400 font-bold leading-none mb-0.5">Your Cart</span>
                <span className="text-xs font-semibold text-gray-700">{totalItems} {totalItems === 1 ? 'item' : 'items'}</span>
              </div>
            </div>

            {/* Right Side: Price Metadata & Micro Action Indicator */}
            <div className="hidden md:flex items-center gap-3 border-l border-gray-100 pl-4">
              <div className="text-right">
                <span className="block text-[10px] uppercase tracking-wider text-gray-400 font-bold leading-none mb-0.5">Subtotal</span>
                <span className="text-sm font-bold text-amber-600">₨{pricing.subtotal.toLocaleString()}</span>
              </div>
              <motion.div
                variants={{
                  initial: { x: 0 },
                  hover: { x: 3 }
                }}
                initial="initial"
                whileHover="hover"
                transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                className="bg-amber-50 p-1.5 rounded-lg text-amber-600"
              >
                <ArrowRight size={14} strokeWidth={2.5} />
              </motion.div>
            </div>
          </motion.button>
        </motion.div>
      </div>
    </>
  );
};