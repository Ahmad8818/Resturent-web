import React from 'react';

const MobileAppSection: React.FC = () => {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row items-center gap-6">
        <div>
          <h3 className="text-xl font-bold">Get the App</h3>
          <p className="text-gray-600 mt-2">Order on the go with our mobile app.</p>
          <div className="mt-4 flex gap-3">
            <div className="bg-gray-900 text-white px-4 py-2 rounded-lg">App Store</div>
            <div className="bg-black/90 text-white px-4 py-2 rounded-lg">Google Play</div>
          </div>
        </div>

        <div className="ml-auto w-40 h-80 bg-gray-100 rounded-2xl flex items-center justify-center">Phone Mock</div>
      </div>
    </div>
  );
};

export default MobileAppSection;
