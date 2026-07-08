import React from 'react';
import { DealStatus } from '../../types/deal.types';

interface DealStatusBadgeProps {
  status: DealStatus;
}

export const DealStatusBadge: React.FC<DealStatusBadgeProps> = ({ status }) => {
  const styles = {
    ACTIVE: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
    INACTIVE: 'bg-zinc-500/10 text-zinc-400 border border-zinc-500/20',
    EXPIRED: 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wider ${styles[status] || styles.INACTIVE}`}>
      {status}
    </span>
  );
};
export default DealStatusBadge;
