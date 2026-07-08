import React from 'react';
import { DealType } from '../../types/deal.types';
import { Layers, Percent, DollarSign, Gift, Ticket, Clock } from 'lucide-react';

interface DealTypeSelectorProps {
  value: DealType;
  onChange: (type: DealType) => void;
}

export const DealTypeSelector: React.FC<DealTypeSelectorProps> = ({ value, onChange }) => {
  const types = [
    {
      id: 'COMBO' as DealType,
      title: 'Combo Deal',
      description: 'Group products together for a single discounted price. E.g., Burger + Fries + Drink.',
      icon: Layers,
      color: 'text-violet-400 bg-violet-500/10 border-violet-500/20'
    },
    {
      id: 'PERCENTAGE' as DealType,
      title: 'Percentage Discount',
      description: 'Apply a percentage discount on selected menu items. E.g., 20% off all Burgers.',
      icon: Percent,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
    },
    {
      id: 'FIXED' as DealType,
      title: 'Fixed Discount',
      description: 'Deduct a flat amount from selected products. E.g., Save 500 PKR on Steaks.',
      icon: DollarSign,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20'
    },
    {
      id: 'BUY_GET' as DealType,
      title: 'Buy X Get Y (BOGO)',
      description: 'Configure buy-one-get-one or buy-X-get-Y-free offers. E.g., Buy 2 burgers, get 1 free.',
      icon: Gift,
      color: 'text-sky-400 bg-sky-500/10 border-sky-500/20'
    },
    {
      id: 'COUPON' as DealType,
      title: 'Coupon Based Deal',
      description: 'Customers unlock discount using a promo code. E.g., Use code SAVE20.',
      icon: Ticket,
      color: 'text-rose-400 bg-rose-500/10 border-rose-500/20'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {types.map((type) => {
        const Icon = type.icon;
        const isSelected = value === type.id;
        return (
          <button
            key={type.id}
            type="button"
            onClick={() => onChange(type.id)}
            className={`flex flex-col text-left p-3 rounded-xl border transition-all duration-200 outline-none ${
              isSelected
                ? 'bg-zinc-800 border-primary ring-2 ring-primary/20'
                : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'
            }`}
          >
            <div className={`p-1 rounded-lg border mb-1 inline-flex ${type.color}`}>
              <Icon className="w-4 h-4" />
            </div>
            <h4 className="text-white font-semibold text-lg">{type.title}</h4>
            <p className="text-zinc-400 text-sm mt-1 leading-relaxed">{type.description}</p>
          </button>
        );
      })}
    </div>
  );
};
export default DealTypeSelector;
