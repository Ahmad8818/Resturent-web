import React from 'react';

export const GlassCard: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-[#1A1F2C]/80 backdrop-blur-xl border border-white/5 rounded-2xl shadow-2xl ${className}`}>
    {children}
  </div>
);

export const GradientText: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <span className={`bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent ${className}`}>
    {children}
  </span>
);

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const styles: Record<string, string> = {
    CREATED: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
    CONFIRMED: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    PREPARING: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
    READY: 'bg-green-500/10 text-green-500 border-green-500/20',
    SERVED: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
    PICKED_UP: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
    OUT_FOR_DELIVERY: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    DELIVERED: 'bg-green-500/10 text-green-500 border-green-500/20',
    COMPLETED: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
    CANCELLED: 'bg-red-500/10 text-red-500 border-red-500/20',
    Available: 'bg-green-500/10 text-green-500 border-green-500/20',
    'Out of Stock': 'bg-red-500/10 text-red-500 border-red-500/20',
  };
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${styles[status] || 'bg-gray-500/10 text-gray-400'}`}>
      {status}
    </span>
  );
};
