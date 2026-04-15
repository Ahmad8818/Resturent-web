import React from 'react';
import {
  DollarSign, ShoppingBag, Users, Utensils,
  ArrowUpRight, ArrowDownRight, Plus, Clock, Loader
} from 'lucide-react';
import { GlassCard, StatusBadge } from '../components/ui/Cards';
import { REVENUE_DATA } from '../utils/mockData';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer
} from 'recharts';

import { CanAccess } from '../components/CanAccess';
import { useAuth } from '../context/AuthContext';
import { useDashboardStats } from '../hooks/dashboard';
import { useOrdersQuery } from '../hooks/order';
import { Order } from '../types';

export const DashboardView = () => {
  const { user: currentUser } = useAuth();
  const { data: statsData, isLoading: isStatsLoading } = useDashboardStats();
  const { data: orders = [], isLoading: isOrdersLoading } = useOrdersQuery({ limit: 5 });

  const stats = [
    { 
      label: 'Total Revenue', 
      value: `$${statsData?.orderStats?.totalRevenue?.toLocaleString() || '0.00'}`, 
      trend: '+12.5%', 
      isUp: true, 
      icon: DollarSign, 
      color: 'from-emerald-400 to-teal-500' 
    },
    { 
      label: 'Total Orders', 
      value: statsData?.orderStats?.totalOrders || '0', 
      trend: '+8.2%', 
      isUp: true, 
      icon: ShoppingBag, 
      color: 'from-indigo-400 to-purple-500' 
    },
    { 
      label: currentUser?.role === 'manager' ? 'Branch Staff' : 'Active Customers', 
      value: currentUser?.role === 'manager' ? (statsData?.staffCount || '0') : (statsData?.userCount || '0'), 
      trend: '+2.4%', 
      isUp: true, 
      icon: Users, 
      color: 'from-pink-400 to-rose-500' 
    },
    { 
      label: 'Menu Items', 
      value: statsData?.menuCount || '0', 
      trend: '+4.1%', 
      isUp: true, 
      icon: Utensils, 
      color: 'from-amber-400 to-orange-500' 
    },
  ];

  if (isStatsLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <Loader className="w-10 h-10 text-indigo-500 animate-spin" />
        <p className="text-gray-400 font-medium">Analyzing restaurant data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Dashboard Overview</h1>
          <p className="text-sm text-gray-400 mt-1">Real-time performance and operational insights</p>
        </div>
        <CanAccess requiredRole="admin">
          <button className="hidden sm:flex items-center px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-90 text-white rounded-xl shadow-lg shadow-indigo-500/20 transition-all font-semibold">
            <Plus className="w-4 h-4 mr-2" /> New Order
          </button>
        </CanAccess>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <GlassCard key={i} className="p-6 relative overflow-hidden group">
            <div className={`absolute -right-6 -top-6 w-24 h-24 bg-gradient-to-br ${stat.color} rounded-full opacity-5 blur-2xl group-hover:opacity-10 transition-opacity`} />
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{stat.label}</p>
                <h3 className="text-2xl font-black text-white mt-1">{stat.value}</h3>
              </div>
              <div className={`p-2.5 rounded-xl bg-gradient-to-br ${stat.color} shadow-lg shadow-black/20`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
            </div>
            <div className="flex items-center text-xs">
              <span className={`flex items-center ${stat.isUp ? 'text-emerald-400' : 'text-rose-400'} font-bold`}>
                {stat.isUp ? <ArrowUpRight className="w-3.5 h-3.5 mr-1" /> : <ArrowDownRight className="w-3.5 h-3.5 mr-1" />}
                {stat.trend}
              </span>
              <span className="text-gray-500 ml-2 font-medium">vs last period</span>
            </div>
          </GlassCard>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GlassCard className="lg:col-span-2 p-6">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-lg font-bold text-white tracking-tight">Revenue Analytics</h2>
            <div className="flex gap-2">
              <div className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse mt-1.5" />
              <span className="text-xs text-indigo-400 font-bold uppercase tracking-widest">Live Feed</span>
            </div>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={statsData?.orderStats?.revenueAnalytics || REVENUE_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b80" fontSize={11} fontWeight="bold" tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#64748b80" fontSize={11} fontWeight="bold" tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                <RechartsTooltip
                  contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '12px', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#818CF8', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-white tracking-tight">Latest Orders</h2>
            <button className="text-xs font-bold text-indigo-400 hover:text-indigo-300 uppercase tracking-widest transition-colors">View All</button>
          </div>
          <div className="space-y-4">
            {isOrdersLoading ? (
               [...Array(4)].map((_, i) => <div key={i} className="h-16 rounded-xl bg-white/5 animate-pulse" />)
            ) : orders.slice(0, 5).map((order: Order) => (
              <div key={order._id} className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-white/5 hover:bg-white/[0.06] transition-all cursor-pointer group">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-500/20 transition-colors">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{order.user?.name || 'Guest User'}</p>
                    <p className="text-[10px] font-mono text-gray-500 mt-0.5">{order.orderCode} • {order.items.length} items</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-white">${order.totalAmount?.toFixed(2)}</p>
                  <div className="mt-1 transform scale-75 origin-right">
                    <StatusBadge status={order.orderStatus} />
                  </div>
                </div>
              </div>
            ))}
            {!isOrdersLoading && orders.length === 0 && (
              <div className="text-center py-10 opacity-20">
                <ShoppingBag className="w-12 h-12 mx-auto mb-2" />
                <p className="text-sm font-bold">No recent orders</p>
              </div>
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
