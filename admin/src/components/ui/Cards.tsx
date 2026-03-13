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
    Pending: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
    Preparing: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    Ready: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
    Delivered: 'bg-green-500/10 text-green-500 border-green-500/20',
    Available: 'bg-green-500/10 text-green-500 border-green-500/20',
    'Out of Stock': 'bg-red-500/10 text-red-500 border-red-500/20',
  };
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${styles[status] || 'bg-gray-500/10 text-gray-400'}`}>
      {status}
    </span>
  );
};
