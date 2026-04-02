import React, { useState } from 'react';
import { ChevronDown, Loader } from 'lucide-react';

interface StatusDropdownProps {
  currentStatus: string;
  orderId: string;
  onStatusChange: (newStatus: string) => Promise<void>;
  disabled?: boolean;
  isLoading?: boolean;
}

export const StatusDropdown: React.FC<StatusDropdownProps> = ({
  currentStatus,
  orderId,
  onStatusChange,
  disabled = false,
  isLoading: externalLoading = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [internalLoading, setInternalLoading] = useState(false);

  const isLoading = externalLoading || internalLoading;

  const statuses = [
    { value: 'pending', label: 'Pending', color: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20' },
    { value: 'preparing', label: 'Preparing', color: 'text-blue-500 bg-blue-500/10 border-blue-500/20' },
    { value: 'ready', label: 'Ready', color: 'text-orange-500 bg-orange-500/10 border-orange-500/20' },
    { value: 'out_for_delivery', label: 'Out for Delivery', color: 'text-purple-500 bg-purple-500/10 border-purple-500/20' },
    { value: 'delivered', label: 'Delivered', color: 'text-green-500 bg-green-500/10 border-green-500/20' },
    { value: 'cancelled', label: 'Cancelled', color: 'text-red-500 bg-red-500/10 border-red-500/20' },
  ];

  const getCurrentStatusInfo = () => {
    return statuses.find(s => s.value === currentStatus) || statuses[0];
  };

  const handleStatusUpdate = async (newStatus: string) => {
    if (newStatus === currentStatus) {
      setIsOpen(false);
      return;
    }

    setInternalLoading(true);
    try {
      await onStatusChange(newStatus);
      setIsOpen(false);
    } catch (error) {
      console.error('Error updating status:', error);
    } finally {
      setInternalLoading(false);
    }
  };

  const currentStatusInfo = getCurrentStatusInfo();

  return (
    <div className="relative">
      <button
        onClick={() => !isLoading && setIsOpen(!isOpen)}
        disabled={disabled || isLoading}
        className={`flex items-center justify-between w-full px-3 py-2 rounded-lg border text-xs font-medium transition-all ${
          currentStatusInfo.color
        } ${isLoading ? 'opacity-75 cursor-not-allowed' : 'hover:opacity-80 cursor-pointer'}`}
      >
        <span className="flex items-center gap-2">
          {isLoading && <Loader className="w-3 h-3 animate-spin" />}
          {currentStatusInfo.label}
        </span>
        <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-[#1A1F2C] border border-white/10 rounded-lg shadow-xl z-10 overflow-hidden">
          {statuses.map(status => (
            <button
              key={status.value}
              onClick={() => handleStatusUpdate(status.value)}
              className={`w-full text-left px-3 py-2.5 text-xs font-medium transition-all hover:bg-white/5 ${
                status.value === currentStatus ? 'bg-white/10 ' : ''
              }${status.color}`}
            >
              {status.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
