import React from 'react';
import { motion } from 'framer-motion';

const features = [
  { title: 'Fresh Daily', desc: 'Sourced from local farms', icon: '🥬' },
  { title: 'Fast Delivery', desc: 'Hot & on time', icon: '🚚' },
  { title: 'Hygienic Kitchen', desc: 'Strict hygiene standards', icon: '🧼' },
  { title: 'Award Winning', desc: 'Loved by customers', icon: '🏆' },
];

const FeaturesSection: React.FC = () => {
  return (
    <div>
      <h3 className="text-xl font-bold text-gray-900 mb-6">Features</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {features.map((f) => (
          <motion.div whileHover={{ y: -6 }} key={f.title} className="bg-white rounded-2xl p-4 shadow-sm">
            <div className="text-2xl mb-2">{f.icon}</div>
            <div className="font-semibold">{f.title}</div>
            <div className="text-sm text-gray-500">{f.desc}</div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default FeaturesSection;
