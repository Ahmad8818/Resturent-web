import React, { useState } from 'react';
import { useBranch } from '@/hooks/useBranch';
import { IBranch } from '@/types/booking';
import { MapPin, Clock, Truck, Utensils, Navigation, Compass, Sparkles, Phone } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface BranchSelectorProps {
  isOpen: boolean;
  onClose?: () => void;
  canDismiss?: boolean;
}

export const BranchSelector: React.FC<BranchSelectorProps> = ({
  isOpen,
  onClose,
  canDismiss = false
}) => {
  const {
    selectedBranch,
    selectBranch,
    branchesWithDistance = [],
    isLoadingBranches,
    requestUserLocation,
    userCoords
  } = useBranch();

  const [searchTerm, setSearchTerm] = useState('');

  if (!isOpen) return null;

  // Determine if branch is currently open
  // const isBranchOpen = (branch: IBranch) => {
  //   const now = new Date();
  //   const day = now.getDay(); // 0-6
  //   const hoursToday = branch.operatingHours.find(oh => oh.dayOfWeek === day);
  //   if (!hoursToday) return false;

  //   const [openH, openM] = hoursToday.openTime.split(':').map(Number);
  //   const [closeH, closeM] = hoursToday.closeTime.split(':').map(Number);
    
  //   const openTimeDate = new Date();
  //   openTimeDate.setHours(openH, openM, 0);
  //   const closeTimeDate = new Date();
  //   closeTimeDate.setHours(closeH, closeM, 0);

  //   return now >= openTimeDate && now <= closeTimeDate;
  // };

  const isBranchOpen = (branch: IBranch) => {
  // If branch or operatingHours doesn't exist, safely return false
  if (!branch?.operatingHours) return false;

  const now = new Date();
  const day = now.getDay(); // 0-6
  
  // Optional chaining added here just in case, though the IF check above covers it
  const hoursToday = branch.operatingHours.find(oh => oh.dayOfWeek === day);
  if (!hoursToday) return false;

  const [openH, openM] = hoursToday.openTime.split(':').map(Number);
  const [closeH, closeM] = hoursToday.closeTime.split(':').map(Number);
  
  const openTimeDate = new Date();
  openTimeDate.setHours(openH, openM, 0);
  const closeTimeDate = new Date();
  closeTimeDate.setHours(closeH, closeM, 0);

  return now >= openTimeDate && now <= closeTimeDate;
};

  const getTodaysHours = (branch: IBranch) => {
    if (!branch?.operatingHours?.length) return 'Hours not available';

    const now = new Date();
    const day = now.getDay();
    const hoursToday = branch.operatingHours.find((oh) => oh.dayOfWeek === day);

    if (!hoursToday) return 'Hours not available';

    return `${hoursToday.openTime} - ${hoursToday.closeTime}`;
  };

  const filteredBranches = (branchesWithDistance || []).filter(branch => 
    branch.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    branch.location?.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    branch.location?.address?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-9999 flex items-center justify-center p-4 md:p-6 bg-secondary/80 backdrop-blur-md overflow-y-auto no-scrollbar">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white rounded-32px shadow-2xl max-w-4xl w-full overflow-hidden relative my-auto border border-gray-100"
        >
          {/* Decorative Gradients */}
          <div className="absolute top-0 right-0 -mr-24 -mt-24 w-80 h-80 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -ml-24 -mb-24 w-80 h-80 bg-orange-100 rounded-full blur-3xl pointer-events-none" />

          <div className="p-6 md:p-10 relative z-10">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider mb-3">
                <Sparkles size={14} className="animate-pulse" /> Welcome to Culinary Delight
              </div>
              <h2 className="text-3xl md:text-4xl font-heading text-secondary mb-2">Select Your Dining Branch</h2>
              <p className="text-gray-500 text-sm md:text-base max-w-md mx-auto">
                Choose a branch near you to browse the menu, place orders, or book a table.
              </p>
            </div>

            {/* Actions Bar */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <input
                type="text"
                placeholder="Search by city, name or street..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="grow p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:border-primary transition-all text-secondary"
              />
              <button
                onClick={requestUserLocation}
                className="flex items-center justify-center gap-2 p-4 bg-secondary text-white rounded-2xl hover:bg-secondary/95 transition-all font-bold group shadow-md"
              >
                {userCoords ? (
                  <Navigation size={18} className="text-primary animate-spin" />
                ) : (
                  <Compass size={18} className="text-primary group-hover:rotate-45 transition-transform" />
                )}
                <span>Find Nearest Branch</span>
              </button>
            </div>

            {/* Branch Cards Container */}
            {isLoadingBranches ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 min-h-300px">
                {[1, 2, 3, 4].map(idx => (
                  <div key={idx} className="bg-gray-50/50 rounded-3xl p-6 border border-gray-100 animate-pulse space-y-4">
                    <div className="h-6 bg-gray-200 rounded w-1/3" />
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                    <div className="flex gap-2">
                      <div className="h-8 bg-gray-200 rounded-full w-24" />
                      <div className="h-8 bg-gray-200 rounded-full w-24" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredBranches.length === 0 ? (
              <div className="text-center py-16 bg-gray-50/50 rounded-3xl border border-dashed border-gray-200">
                <MapPin size={48} className="mx-auto text-gray-300 mb-3" />
                <p className="text-gray-400 font-medium">No branches match your search.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-h-420px overflow-y-auto pr-2 no-scrollbar">
                {filteredBranches.map((branch) => {
                  const isOpen = isBranchOpen(branch);
                  const isSelected = selectedBranch?._id === branch._id;
                  const todaysHours = getTodaysHours(branch);
                  const phoneNumber = branch.contact?.phone || 'Phone not available';

                  return (
                    <motion.div
                      key={branch._id}
                      whileHover={{ y: -4 }}
                      onClick={() => {
                        selectBranch(branch);
                        if (onClose) onClose();
                      }}
                      className={`relative flex flex-col justify-between p-6 rounded-[28px] border-2 cursor-pointer transition-all duration-300 ${
                        isSelected
                          ? 'border-primary bg-primary/5 shadow-lg shadow-primary/5'
                          : 'border-gray-150 bg-white hover:border-primary/50 hover:shadow-md'
                      }`}
                    >
                      <div>
                        {/* Title and distance */}
                        <div className="flex justify-between items-start gap-4 mb-2">
                          <h3 className="font-heading text-xl text-secondary">{branch.name}</h3>
                          {(branch as any).distance !== undefined && (
                            <span className="text-xs bg-secondary text-primary font-black px-2.5 py-1 rounded-full flex items-center gap-1">
                              <Navigation size={10} /> {(branch as any).distance} km away
                            </span>
                          )}
                        </div>

                        {/* Address */}
                        {/* <p className="text-gray-400 text-sm mb-4 leading-relaxed flex items-start gap-2">
                          <MapPin size={16} className="text-primary mt-0.5 shrink-0" />
                          <span>{branch.location.address}, {branch.location.city}</span>
                        </p>
                      */}
                      {/* Address */}
<div className="space-y-2 text-sm text-gray-500 mb-4">
  <p className="leading-relaxed flex items-start gap-2">
    <MapPin size={16} className="text-primary mt-0.5 shrink-0" />
    <span>
      {branch.location?.address}{branch.location?.city ? `, ${branch.location.city}` : 'Address not available'}
    </span>
  </p>
  <p className="leading-relaxed flex items-center gap-2">
    <Clock size={16} className="text-primary shrink-0" />
    <span>Today: {todaysHours}</span>
  </p>
  <p className="leading-relaxed flex items-center gap-2">
    <Phone size={16} className="text-primary shrink-0" />
    <span>{phoneNumber}</span>
  </p>
</div>
</div> 

                      {/* Status Badges */}
                      <div className="flex flex-wrap gap-2 items-center mt-2 pt-4 border-t border-gray-100">
                        {/* Open/Close status */}
                        <span className={`text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5 ${
                          isOpen ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          <Clock size={12} />
                          {isOpen ? 'Open Now' : 'Closed'}
                        </span>

                        {/* Delivery status */}
                        <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 text-blue-700 flex items-center gap-1.5">
                          <Truck size={12} />
                          Delivery Available
                        </span>

                        {/* Prep time (hardcoded for SaaS display standard) */}
                        <span className="text-xs font-bold px-3 py-1 rounded-full bg-orange-50 text-orange-700 flex items-center gap-1.5">
                          <Utensils size={12} />
                          ~25 min prep
                        </span>
                      </div>

                      {/* Active indicator */}
                      {isSelected && (
                        <div className="absolute top-4 right-4 w-3.5 h-3.5 bg-primary rounded-full ring-4 ring-primary/20 animate-pulse" />
                      )}
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* Footer / Dismiss Button */}
            {canDismiss && selectedBranch && (
              <div className="mt-8 text-center">
                <button
                  onClick={onClose}
                  className="px-6 py-2 text-sm font-bold text-gray-500 hover:text-secondary underline underline-offset-4"
                >
                  Dismiss and continue with {selectedBranch.name}
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
