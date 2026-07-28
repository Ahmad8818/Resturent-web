import React from 'react';
import { useOrderTypeStore, OrderType } from '@/stores/useOrderTypeStore';
import { useBranch } from '@/hooks/useBranch';
import { useAuth } from '@/hooks/useAuth';
import toast from 'react-hot-toast';
import { ShoppingBag, Truck, Calendar, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

interface OrderTypeOption {
  id: OrderType;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

const options: OrderTypeOption[] = [
  // {
  //   id: 'dinein',
  //   title: 'Dine-In',
  //   description: 'Enjoy your meal in our restaurant. No account required.',
  //   icon: Utensils,
  //   color: 'bg-orange-500 text-orange-500'
  // },
  {
    id: 'online', // maps to Delivery in backend terminology
    title: 'Delivery',
    description: 'Delivered hot to your absolute doorstep.',
    icon: Truck,
    color: 'bg-blue-500 text-blue-500'
  },
  {
    id: 'takeaway',
    title: 'Takeaway',
    description: 'Pick up your food at your convenience.',
    icon: ShoppingBag,
    color: 'bg-green-500 text-green-500'
  },
  {
    id: 'booking',
    title: 'Book a Table',
    description: 'Reserve a table for a special occasion.',
    icon: Calendar,
    color: 'bg-purple-500 text-purple-500'
  }
];

export const OrderTypeSelector: React.FC = () => {
  const { orderType, setOrderType } = useOrderTypeStore();
  const { selectedBranch } = useBranch();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Rules based on selected branch
  const isAvailable = (id: OrderType): boolean => {
    if (id === 'dinein' && !isAuthenticated) return false;
    if (!selectedBranch) return true;
    
    // For demonstration, Branch B (e.g. any branch with "B" or "West" in name) has delivery disabled
    if (id === 'online' && selectedBranch.name.toLowerCase().includes('branch b')) {
      return false;
    }
    return true;
  };

  const handleSelect = (id: OrderType) => {
    if (!isAvailable(id)) {
      if (id === 'dinein') {
        toast.error('Please login to use dine-in orders.');
      }
      return;
    }
    setOrderType(id);
    if (id === 'booking') {
      navigate('/book-table');
    }
  };

  return (
    <div className="space-y-4">
      <h4 className="text-lg font-heading text-secondary mb-1">Select Order Type</h4>
      <p className="text-gray-400 text-xs mb-4">
        Choose how you would like to receive your order. Some options depend on branch capability.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {options.map((opt) => {
          const Icon = opt.icon;
          const active = orderType === opt.id;
          const available = isAvailable(opt.id);

          return (
            <motion.button
              key={opt.id}
              whileTap={available ? { scale: 0.98 } : {}}
              onClick={() => handleSelect(opt.id)}
              type="button"
              className={`flex items-start gap-4 p-5 rounded-3xl border-2 text-left transition-all relative overflow-hidden ${
                !available
                  ? 'opacity-40 cursor-not-allowed border-gray-100 bg-gray-50'
                  : active
                  ? 'border-primary bg-primary/5 shadow-sm'
                  : 'border-gray-150 bg-white hover:border-primary/50'
              }`}
            >
              {/* Left icon box */}
              <div className={`p-3 rounded-2xl bg-gray-50 flex-shrink-0 ${active ? 'text-primary bg-primary/10' : 'text-secondary'}`}>
                <Icon className="size-6" />
              </div>

              {/* Middle details */}
              <div className="flex-1 min-w-0 pr-4">
                <h5 className="font-bold text-secondary text-base mb-1">{opt.title}</h5>
                <p className="text-gray-450 text-xs leading-relaxed">{opt.description}</p>
                
                {!available && (
                  <span className="inline-block mt-2 text-[10px] font-bold uppercase tracking-widest text-red-500 bg-red-50 px-2 py-0.5 rounded">
                    Temporarily Unavailable
                  </span>
                )}
              </div>

              {/* Selection Checkmark */}
              {active && available && (
                <div className="absolute top-4 right-4 text-primary">
                  <CheckCircle2 size={18} fill="currentColor" className="text-white fill-primary" />
                </div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
