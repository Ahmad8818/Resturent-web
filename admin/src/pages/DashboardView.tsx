import React, { useState, useMemo } from 'react';
import {
  DollarSign, ShoppingBag, ArrowUpRight, ArrowDownRight, Plus, Loader, AlertTriangle, Filter, Calendar, TrendingUp
} from 'lucide-react';
import { GlassCard, StatusBadge } from '../components/ui/Cards';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer, BarChart, Bar, Cell
} from 'recharts';
import { useBranch } from '../context/BranchContext';

import { CanAccess } from '../components/CanAccess';
import { useAuth } from '../context/AuthContext';
import { useAnalyticsOverview, useTopSellingProducts } from '../hooks/analytics';
import { AnalyticsFilters } from '../services/analyticsService';
import { useNavigate } from 'react-router-dom';

export const DashboardView = () => {
  const { user: currentUser } = useAuth();
  const { selectedBranchId } = useBranch();

  // State for filters
  const [filters, setFilters] = useState<AnalyticsFilters>({});
  const [showFilters, setShowFilters] = useState(false);

  // Format dates for API
  // const apiFilters = useMemo(() => ({
  //   ...filters,
  //   fromDate: filters.fromDate ? new Date(filters.fromDate).toISOString() : undefined,
  //   toDate: filters.toDate ? new Date(filters.toDate).toISOString() : undefined
  // }), [filters]);

  const apiFilters = useMemo(() => ({


...filters,


branchId:selectedBranchId,



fromDate:

filters.fromDate

?

new Date(filters.fromDate)
.toISOString()

:

undefined,



toDate:

filters.toDate

?

new Date(filters.toDate)
.toISOString()

:

undefined



}),[

filters,

selectedBranchId

]);

  const { data: analyticsData, isLoading: isAnalyticsLoading, error: analyticsError } = useAnalyticsOverview(apiFilters);
  const { data: topProducts = [], isLoading: isProductsLoading } = useTopSellingProducts(apiFilters, 10);
  const navigate = useNavigate()
  // Safe analytics extraction
  const safeAnalytics = {
    totalRevenue: analyticsData?.overview?.totalRevenue ?? 0,
    totalCost: analyticsData?.overview?.totalCost ?? 0,
    totalProfit: analyticsData?.overview?.totalProfit ?? 0,
    profitMargin: analyticsData?.overview?.profitMargin ?? 0,
    totalOrders: analyticsData?.overview?.totalOrders ?? 0,
  };

  // Validate profit calculation consistency
  const calculatedProfit = safeAnalytics.totalRevenue - safeAnalytics.totalCost;
  const discrepancy = Math.abs(safeAnalytics.totalProfit - calculatedProfit);

  if (discrepancy > 0.01) {
    console.warn('⚠️ Analytics data inconsistency detected', {
      serverProfit: safeAnalytics.totalProfit,
      calculatedProfit,
      discrepancy
    });
  }

  // const stats = [
  //   {
  //     label: 'Total Revenue',
  //     value: `₨${safeAnalytics.totalRevenue.toLocaleString(undefined, { 
  //       minimumFractionDigits: 2, 
  //       maximumFractionDigits: 2 
  //     })}`,
  //     trend: '+12.5%',
  //     isUp: true,
  //     icon: DollarSign,
  //     color: 'from-emerald-400 to-teal-500',
  //     tooltip: 'Only paid and completed orders'
  //   },
  //   {
  //     label: 'Total Cost',
  //     value: `₨${safeAnalytics.totalCost.toLocaleString(undefined, { 
  //       minimumFractionDigits: 2, 
  //       maximumFractionDigits: 2 
  //     })}`,
  //     trend: '+8.2%',
  //     isUp: true,
  //     icon: ArrowDownRight,
  //     color: 'from-pink-400 to-rose-500',
  //     tooltip: 'Cost of ingredients based on recipes'
  //   },
  //   {
  //     label: 'Total Profit',
  //     value: `₨${safeAnalytics.totalProfit.toLocaleString(undefined, { 
  //       minimumFractionDigits: 2, 
  //       maximumFractionDigits: 2 
  //     })}`,
  //     trend: `${safeAnalytics.profitMargin?.toFixed(1) || '0'}% Margin`,
  //     isUp: true,
  //     icon: ArrowUpRight,
  //     color: 'from-indigo-400 to-purple-500',
  //     tooltip: 'Revenue minus Cost'
  //   },
  //   {
  //     label: 'Completed Orders',
  //     value: safeAnalytics.totalOrders,
  //     trend: '+4.1%',
  //     isUp: true,
  //     icon: ShoppingBag,
  //     color: 'from-amber-400 to-orange-500',
  //     tooltip: 'Completed and paid orders only'
  //   },
  // ];

  // Color palette for chart

const stats = [
  {
    label: 'Total Revenue',
    value: `₨${(safeAnalytics.totalRevenue || 0).toLocaleString(undefined, { 
      maximumFractionDigits: 0 
    })}`,
    trend: '+12.5%',
    isUp: true,
    icon: DollarSign,
    color: 'from-emerald-400 to-teal-500',
    tooltip: 'Only paid and completed orders'
  },
  {
    label: 'Total Cost',
    value: `₨${(safeAnalytics.totalCost || 0).toLocaleString(undefined, { 
      maximumFractionDigits: 0 
    })}`,
    trend: '+8.2%',
    isUp: true,
    icon: ArrowDownRight,
    color: 'from-pink-400 to-rose-500',
    tooltip: 'Cost of ingredients based on recipes'
  },
  {
    label: 'Total Profit',
    value: `₨${(safeAnalytics.totalProfit || 0).toLocaleString(undefined, { 
      maximumFractionDigits: 0 
    })}`,
    trend: `${safeAnalytics.profitMargin?.toFixed(0) || '0'}% Margin`,
    isUp: true,
    icon: ArrowUpRight,
    color: 'from-indigo-400 to-purple-500',
    tooltip: 'Revenue minus Cost'
  },
  {
    label: 'Completed Orders',
    value: Math.trunc(safeAnalytics.totalOrders || 0).toLocaleString(),
    trend: '+4.1%',
    isUp: true,
    icon: ShoppingBag,
    color: 'from-amber-400 to-orange-500',
    tooltip: 'Completed and paid orders only'
  },
];

  const colors = ['#6366f1', '#f43f5e', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4', '#14b8a6'];

  if (isAnalyticsLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <Loader className="w-10 h-10 text-indigo-500 animate-spin" />
        <p className="text-gray-400 font-medium">Analyzing restaurant analytics...</p>
      </div>
    );
  }

  if (analyticsError) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <AlertTriangle className="w-10 h-10 text-rose-500" />
        <p className="text-rose-400 font-semibold">Failed to load analytics</p>
        <p className="text-gray-500 text-sm">Please verify your connection and permissions.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Dashboard Overview</h1>
          <p className="text-sm text-gray-400 mt-1">Real-time performance and operational insights</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className="hidden sm:flex items-center px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl border border-white/10 transition-all font-semibold"
          >
            <Filter className="w-4 h-4 mr-2" /> Filters
          </button>
          <CanAccess requiredRole="admin">
            <button onClick={()=>{navigate('/admin/orders')}} className="hidden sm:flex items-center px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-90 text-white rounded-xl shadow-lg shadow-indigo-500/20 transition-all font-semibold">
              <Plus className="w-4 h-4 mr-2" /> New Order
            </button>
          </CanAccess>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <GlassCard className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Order Type Filter */}
            <div>
              <label className="block text-sm font-bold text-gray-300 mb-2">Order Type</label>
              <select
                value={filters.orderType || ''}
                onChange={(e) => setFilters({ ...filters, orderType: e.target.value as any || undefined })}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option className='text-black' value="">All Order Types</option>
                <option className='text-black' value="dinein">Dine-in</option>
                <option className='text-black' value="takeaway">Takeaway</option>
                <option className='text-black' value="online">Online</option>
              </select>
            </div>

            {/* From Date */}
            <div>
              <label className="block text-sm font-bold text-gray-300 mb-2">From Date</label>
              <input
                type="date"
                value={filters.fromDate || ''}
                onChange={(e) => setFilters({ ...filters, fromDate: e.target.value || undefined })}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* To Date */}
            <div>
              <label className="block text-sm font-bold text-gray-300 mb-2">To Date</label>
              <input
                type="date"
                value={filters.toDate || ''}
                onChange={(e) => setFilters({ ...filters, toDate: e.target.value || undefined })}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Active Filters Display */}
          {(filters.orderType || filters.fromDate || filters.toDate) && (
            <div className="mt-4 flex flex-wrap gap-2">
              {filters.orderType && (
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/20 border border-indigo-500/30 rounded-full text-indigo-300 text-sm">
                  {filters.orderType.charAt(0).toUpperCase() + filters.orderType.slice(1)}
                  <button onClick={() => setFilters({ ...filters, orderType: undefined })} className="ml-1 font-bold">×</button>
                </div>
              )}
              {filters.fromDate && (
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/20 border border-blue-500/30 rounded-full text-blue-300 text-sm">
                  From: {filters.fromDate}
                  <button onClick={() => setFilters({ ...filters, fromDate: undefined })} className="ml-1 font-bold">×</button>
                </div>
              )}
              {filters.toDate && (
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-500/20 border border-purple-500/30 rounded-full text-purple-300 text-sm">
                  To: {filters.toDate}
                  <button onClick={() => setFilters({ ...filters, toDate: undefined })} className="ml-1 font-bold">×</button>
                </div>
              )}
            </div>
          )}
        </GlassCard>
      )}

      {/* KPI Cards */}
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

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue & Profit Chart */}
        <GlassCard className="lg:col-span-2 p-6">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-lg font-bold text-white tracking-tight">Revenue & Profit Analytics</h2>
            <div className="flex gap-2">
              <div className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse mt-1.5" />
              <span className="text-xs text-indigo-400 font-bold uppercase tracking-widest">Live Feed</span>
            </div>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analyticsData?.chartData || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b80" fontSize={11} fontWeight="bold" tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#64748b80" fontSize={11} fontWeight="bold" tickLine={false} axisLine={false} tickFormatter={(value) => `₨${value}`} />
                <RechartsTooltip
                  contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '12px', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                <Area type="monotone" dataKey="cost" name="Cost" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorCost)" />
                <Area type="monotone" dataKey="profit" name="Profit" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorProfit)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Top Selling Products */}
        <GlassCard className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-bold text-white tracking-tight">Top Selling Products</h2>
            </div>
          </div>
          <div className="space-y-3">
            {isProductsLoading ? (
              [...Array(5)].map((_, i) => <div key={i} className="h-14 rounded-lg bg-white/5 animate-pulse" />)
            ) : topProducts.length > 0 ? (
              topProducts.slice(0, 5).map((product, idx) => (
                <div key={product.productId} className="p-3 rounded-lg bg-white/[0.03] border border-white/5 hover:bg-white/[0.06] transition-all group">
                  <div className="flex items-center justify-between">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {idx + 1}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-white truncate">{product.productName}</p>
                        <p className="text-xs text-gray-500 mt-0.5">Avg: ₨{product.averagePrice.toFixed(0)}</p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-black text-emerald-400">{product.totalSold} sold</p>
                      <p className="text-xs text-gray-500 mt-0.5">₨{product.totalRevenue.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 opacity-20">
                <ShoppingBag className="w-10 h-10 mx-auto mb-2" />
                <p className="text-sm font-bold">No products data</p>
              </div>
            )}
          </div>
        </GlassCard>
      </div>

      {/* Order Type Breakdown */}
      {analyticsData?.breakdown && analyticsData.breakdown.length > 0 && (
        <GlassCard className="p-6">
          <h2 className="text-lg font-bold text-white tracking-tight mb-6">Order Type Performance</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {analyticsData.breakdown.map((item, idx) => (
              <div key={item.orderType} className="p-4 rounded-lg bg-white/[0.03] border border-white/5">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{item.orderType}</p>
                <p className="text-2xl font-black text-white mt-2">₨{item.totalRevenue.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-2">{item.totalOrders} orders • ₨{item.averageOrderValue.toFixed(0)} avg</p>
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  );
};
