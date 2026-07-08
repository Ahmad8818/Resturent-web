import React from 'react';
import { TrendingUp, AlertTriangle } from 'lucide-react';

interface DealProfitCardProps {
  sellingPrice: number;
  costPrice: number;
}

export const DealProfitCard: React.FC<DealProfitCardProps> = ({ sellingPrice, costPrice }) => {
  const profit = sellingPrice - costPrice;
  const margin = sellingPrice > 0 ? (profit / sellingPrice) * 100 : 0;
  const isLoss = profit < 0;

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-5 h-5 text-primary" />
        <h3 className="text-white font-semibold text-lg">Pricing Preview</h3>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Cost Price */}
        <div className="p-4 bg-zinc-850 rounded-lg border border-zinc-800/80">
          <p className="text-zinc-500 text-xs font-medium uppercase tracking-wider">Cost Price</p>
          <p className="text-white text-lg font-bold mt-1.5">{costPrice.toLocaleString()} PKR</p>
        </div>

        {/* Selling Price */}
        <div className="p-4 bg-zinc-850 rounded-lg border border-zinc-800/80">
          <p className="text-zinc-500 text-xs font-medium uppercase tracking-wider">Selling Price</p>
          <p className="text-primary text-lg font-bold mt-1.5">{sellingPrice.toLocaleString()} PKR</p>
        </div>

        {/* Profit */}
        <div className={`p-4 bg-zinc-850 rounded-lg border ${
          isLoss ? 'border-rose-500/20 bg-rose-500/5' : 'border-zinc-800/80'
        }`}>
          <p className="text-zinc-500 text-xs font-medium uppercase tracking-wider">Est. Profit</p>
          <p className={`text-lg font-bold mt-1.5 ${isLoss ? 'text-rose-400' : 'text-emerald-400'}`}>
            {profit.toLocaleString()} PKR
          </p>
        </div>

        {/* Margin */}
        <div className="p-4 bg-zinc-850 rounded-lg border border-zinc-800/80">
          <p className="text-zinc-500 text-xs font-medium uppercase tracking-wider">Gross Margin</p>
          <p className={`text-lg font-bold mt-1.5 ${margin < 15 ? 'text-amber-400' : 'text-emerald-400'}`}>
            {margin.toFixed(1)}%
          </p>
        </div>
      </div>

      {isLoss && (
        <div className="flex items-center gap-2 mt-4 p-3 bg-rose-500/10 text-rose-400 rounded-lg border border-rose-500/20 text-xs font-medium">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>Warning: Selling price is lower than the recipe cost price. This deal will result in a loss.</span>
        </div>
      )}
    </div>
  );
};
export default DealProfitCard;
