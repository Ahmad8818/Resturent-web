import React from 'react';
import {
  DollarSign, ShoppingBag, Users, Utensils,
  ArrowUpRight, ArrowDownRight, Plus, Clock
} from 'lucide-react';
import { GlassCard, GradientText, StatusBadge } from '../components/ui/Cards';
import { MOCK_ORDERS, REVENUE_DATA } from '../utils/mockData';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer
} from 'recharts';

import { CanAccess } from '../components/CanAccess';

export const DashboardView = () => {
  const stats = [
    { label: 'Total Revenue', value: '$24,590.00', trend: '+12.5%', isUp: true, icon: DollarSign, color: 'from-emerald-400 to-teal-500' },
    { label: 'Total Orders', value: '1,245', trend: '+8.2%', isUp: true, icon: ShoppingBag, color: 'from-indigo-400 to-purple-500' },
    { label: 'Active Customers', value: '842', trend: '-2.4%', isUp: false, icon: Users, color: 'from-pink-400 to-rose-500' },
    { label: 'Menu Items', value: '124', trend: '+4.1%', isUp: true, icon: Utensils, color: 'from-amber-400 to-orange-500' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>
          <p className="text-sm text-gray-400 mt-1">Welcome back, here's what's happening today.</p>
        </div>
        <CanAccess requiredRole="admin">
          <button className="hidden sm:flex items-center px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-lg shadow-lg shadow-indigo-500/25 transition-all">
            <Plus className="w-4 h-4 mr-2" /> New Order
          </button>
        </CanAccess>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <GlassCard key={i} className="p-6 relative overflow-hidden group">
            {/* 3D-like background decoration */}
            <div className={`absolute -right-6 -top-6 w-24 h-24 bg-gradient-to-br ${stat.color} rounded-full opacity-10 blur-2xl group-hover:opacity-20 transition-opacity`} />

            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-sm font-medium text-gray-400">{stat.label}</p>
                <h3 className="text-2xl font-bold text-white mt-1">{stat.value}</h3>
              </div>
              <div className={`p-2 rounded-xl bg-gradient-to-br ${stat.color} bg-opacity-10 shadow-[0_0_15px_rgba(255,255,255,0.05)]`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
            </div>
            <div className="flex items-center text-sm">
              <span className={`flex items-center ${stat.isUp ? 'text-emerald-400' : 'text-rose-400'} font-medium`}>
                {stat.isUp ? <ArrowUpRight className="w-4 h-4 mr-1" /> : <ArrowDownRight className="w-4 h-4 mr-1" />}
                {stat.trend}
              </span>
              <span className="text-gray-500 ml-2">vs last week</span>
            </div>
          </GlassCard>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <GlassCard className="lg:col-span-2 p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-white">Revenue Analytics</h2>
            <select className="bg-[#0B0F19] border border-white/10 text-sm text-gray-300 rounded-lg px-3 py-1.5 outline-none">
              <option>This Week</option>
              <option>This Month</option>
              <option>This Year</option>
            </select>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_DATA} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#818CF8" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#818CF8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                <RechartsTooltip
                  contentStyle={{ backgroundColor: '#1A1F2C', borderColor: '#ffffff10', borderRadius: '8px', color: '#fff' }}
                  itemStyle={{ color: '#818CF8' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#818CF8" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Recent Orders List */}
        <GlassCard className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-white">Live Orders</h2>
            <button className="text-sm text-indigo-400 hover:text-indigo-300">View All</button>
          </div>
          <div className="space-y-4">
            {MOCK_ORDERS.slice(0, 4).map((order) => (
              <div key={order.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{order.customer}</p>
                    <p className="text-xs text-gray-400">{order.id} • {order.items} items</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-white">${order.total.toFixed(2)}</p>
                  <StatusBadge status={order.status} />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
