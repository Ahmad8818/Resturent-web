import React from 'react';
import { LucideIcon } from 'lucide-react';

interface DealStatsCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: LucideIcon;
  color?: string;
}

export const DealStatsCard: React.FC<DealStatsCardProps> = ({
  title,
  value,
  description,
  icon: Icon,
  color = 'text-primary'
}) => {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 flex items-center justify-between shadow-sm">
      <div>
        <p className="text-zinc-400 text-sm font-medium tracking-wide">{title}</p>
        <h3 className="text-2xl font-bold text-white mt-1">{value}</h3>
        {description && <p className="text-zinc-500 text-xs mt-1">{description}</p>}
      </div>
      <div className={`p-3 rounded-lg bg-zinc-800/50 ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );
};
export default DealStatsCard;
