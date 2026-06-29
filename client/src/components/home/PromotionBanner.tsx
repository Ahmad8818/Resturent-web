import React from 'react';

const PromotionBanner: React.FC = () => {
  return (
    <div className="bg-gradient-to-r from-amber-400 to-amber-100 rounded-2xl p-6 text-white overflow-hidden relative">
      <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row items-center gap-6">
        <div>
          <h3 className="text-2xl font-bold">Today's Promotion</h3>
          <p className="mt-2">Get 20% off on selected combos. Use code <span className="font-semibold">TODAY20</span></p>
          <div className="mt-4">
            <button className="px-4 py-2 bg-white text-amber-500 rounded-lg font-semibold">Claim Offer</button>
          </div>
        </div>

        <div className="ml-auto w-40 h-40 md:w-56 md:h-56 bg-white/30 rounded-2xl flex items-center justify-center overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1543353071-087092ec393a?auto=format&fit=crop&w=800&q=60"
            alt="promo"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
};

export default PromotionBanner;
