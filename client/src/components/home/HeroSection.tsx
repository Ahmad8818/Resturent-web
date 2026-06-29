import React from 'react';
import { motion } from 'framer-motion';

const HeroSection: React.FC = () => {
  return (
    <section className="bg-white py-12 mt-15">
      <div className="max-w-[1200px] pt-5 mx-auto px-4 md:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-3xl md:text-5xl font-bold text-gray-900"
          >
            What are you craving today?
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="mt-4 text-gray-600 max-w-xl"
          >
            Explore fresh dishes, exclusive offers, and fast local delivery from your favourite restaurants.
          </motion.p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button className="px-5 py-3 bg-amber-500 text-white font-semibold rounded-lg shadow hover:bg-amber-600">Search</button>
            <button className="px-5 py-3 bg-white border border-gray-200 text-gray-700 rounded-lg shadow hover:shadow-md">Browse Menu</button>
          </div>

          <div className="mt-6 flex items-center gap-4 text-sm text-gray-600">
            <div className="bg-amber-50 text-amber-600 px-3 py-1 rounded-full font-semibold">Delivery: 30-40m</div>
            <div className="bg-green-50 text-green-600 px-3 py-1 rounded-full font-semibold">Live Orders</div>
          </div>
        </div>

        <div className="relative">
          <div className="w-full h-64 md:h-80 bg-gray-100 rounded-2xl overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1400&q=80"
              alt="Hero food"
              className="w-full h-full object-cover"
            />
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.25 }}
            className="absolute -bottom-6 left-6 w-44 md:w-56 bg-white rounded-2xl shadow-lg p-3"
          >
            <div className="font-bold">Chef's Special</div>
            <div className="text-sm text-gray-500">Try our signature dish</div>
          </motion.div>

          {/* Decorative floating image */}
          <motion.img
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=60"
            alt="Floating food"
            className="hidden md:block absolute -top-8 right-6 w-28 h-28 rounded-2xl object-cover shadow-md"
          />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
