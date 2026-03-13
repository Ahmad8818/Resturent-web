import React from 'react';
import { GlassCard } from '../components/ui/Cards';

export const GenericConstructionView = ({ title, icon: Icon, description }: { title: string, icon: any, description: string }) => (
  <div className="h-[70vh] flex flex-col items-center justify-center animate-in fade-in zoom-in duration-500">
    <div className="relative">
      <div className="absolute inset-0 bg-indigo-500/20 blur-3xl rounded-full" />
      <GlassCard className="p-8 relative text-center max-w-md w-full border border-indigo-500/20 shadow-[0_0_50px_rgba(99,102,241,0.1)]">
        <Icon className="w-16 h-16 text-indigo-400 mx-auto mb-6" />
        <h2 className="text-2xl font-bold text-white mb-2">{title} Module</h2>
        <p className="text-gray-400">{description}</p>
        <button className="mt-8 px-6 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors border border-white/5">
          Configure {title}
        </button>
      </GlassCard>
    </div>
  </div>
);
