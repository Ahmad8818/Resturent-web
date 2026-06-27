import React, { useState } from 'react';
import { useCustomer } from '@/hooks/useCustomer';
import { MapPin, Plus, Check, Home, Briefcase, Landmark } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const AddressSelector: React.FC = () => {
  const { savedAddresses, addSavedAddress, selectedAddress, setSelectedAddress } = useCustomer();
  const [showAddNew, setShowAddNew] = useState(false);
  const [addressType, setAddressType] = useState<'Home' | 'Office' | 'Other'>('Home');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [zipCode, setZipCode] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!street || !city) return;

    const fullAddr = `[${addressType}] ${street}, ${city} ${zipCode}`.trim();
    addSavedAddress(fullAddr);
    
    // Reset state
    setStreet('');
    setCity('');
    setZipCode('');
    setShowAddNew(false);
  };

  const getIcon = (addr: string) => {
    if (addr.includes('[Home]')) return <Home className="text-primary size-5" />;
    if (addr.includes('[Office]')) return <Briefcase className="text-blue-500 size-5" />;
    return <Landmark className="text-purple-500 size-5" />;
  };

  const cleanLabel = (addr: string) => {
    return addr.replace(/^\[(Home|Office|Other)\]\s*/, '');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h4 className="text-lg font-heading text-secondary">Select Delivery Address</h4>
        {!showAddNew && (
          <button
            onClick={() => setShowAddNew(true)}
            className="flex items-center gap-1 text-sm font-black text-primary hover:text-primary/90 transition-colors"
          >
            <Plus size={16} />
            <span>Add New</span>
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {showAddNew ? (
          <motion.form
            key="add-form"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onSubmit={handleSubmit}
            className="p-5 bg-gray-50 rounded-2xl border border-gray-150 space-y-4"
          >
            {/* Address Type Selector */}
            <div className="flex gap-3">
              {(['Home', 'Office', 'Other'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setAddressType(type)}
                  className={`flex-grow py-2 px-3 text-xs font-bold rounded-xl border transition-all ${
                    addressType === type
                      ? 'bg-secondary border-secondary text-white shadow-sm'
                      : 'bg-white border-gray-200 text-gray-400 hover:border-gray-300'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              <input
                type="text"
                placeholder="Street Address, Apartment, Suite"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                required
                className="w-full p-3.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-primary text-sm text-secondary"
              />

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="City"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                  className="w-full p-3.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-primary text-sm text-secondary"
                />
                <input
                  type="text"
                  placeholder="Zip/Postal Code (Optional)"
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  className="w-full p-3.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-primary text-sm text-secondary"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAddNew(false)}
                className="flex-grow py-3 bg-white border border-gray-200 rounded-xl text-gray-500 hover:bg-gray-50 text-sm font-bold transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-grow py-3 bg-primary text-secondary font-black rounded-xl hover:bg-primary/95 text-sm transition-all"
              >
                Save & Select
              </button>
            </div>
          </motion.form>
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {savedAddresses.length === 0 ? (
              <div className="col-span-2 text-center py-10 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                <MapPin size={36} className="mx-auto text-gray-300 mb-2" />
                <p className="text-gray-400 text-sm">No saved addresses yet. Add one to complete delivery ordering.</p>
              </div>
            ) : (
              savedAddresses.map((addr, idx) => {
                const isSelected = selectedAddress === addr || (!selectedAddress && idx === 0);
                
                // auto-select first one if none selected
                if (!selectedAddress && idx === 0) {
                  setSelectedAddress(addr);
                }

                return (
                  <div
                    key={idx}
                    onClick={() => setSelectedAddress(addr)}
                    className={`flex items-start gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                      isSelected
                        ? 'border-primary bg-primary/5 shadow-sm'
                        : 'border-gray-150 bg-white hover:border-primary/50'
                    }`}
                  >
                    <div className="p-2 bg-gray-100 rounded-xl flex-shrink-0">
                      {getIcon(addr)}
                    </div>
                    <div className="flex-grow min-w-0">
                      <h5 className="font-bold text-secondary text-sm">
                        {addr.match(/^\[(.*?)\]/)?.[1] || 'Address'}
                      </h5>
                      <p className="text-gray-400 text-xs truncate leading-relaxed">
                        {cleanLabel(addr)}
                      </p>
                    </div>
                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                        <Check size={12} className="text-secondary font-black" />
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
