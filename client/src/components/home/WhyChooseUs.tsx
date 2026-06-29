import React from 'react';

const reasons = [
  { title: 'Fresh Ingredients', img: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=60' },
  { title: 'Secure Payment', img: 'https://images.unsplash.com/photo-1604908177522-8d7f6e3d4a2b?auto=format&fit=crop&w=400&q=60' },
  { title: 'Live Order Tracking', img: 'https://images.unsplash.com/photo-1546069901-eacef0df6022?auto=format&fit=crop&w=400&q=60' },
  { title: 'Fast Checkout', img: 'https://images.unsplash.com/photo-1499028344343-cd173ffc68a9?auto=format&fit=crop&w=400&q=60' },
];

const WhyChooseUs: React.FC = () => {
  return (
    <div>
      <h3 className="text-xl font-bold text-gray-900 mb-6">Why Choose Us</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {reasons.map((r) => (
          <div key={r.title} className="bg-amber-50 rounded-2xl p-4 shadow-sm text-center">
            <div className="w-16 h-16 mx-auto rounded-lg overflow-hidden mb-3">
              <img src={r.img} alt={r.title} className="w-full h-full object-cover" />
            </div>
            <div className="font-semibold text-gray-900">{r.title}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WhyChooseUs;
