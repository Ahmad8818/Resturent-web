import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, BarChart2, TrendingUp, ShoppingBag, DollarSign,
  Loader, Tag, Activity, Award
} from 'lucide-react';
import { useDealAnalytics } from '../../hooks/deal';

// Simple stat card
const StatCard: React.FC<{
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ElementType;
  gradient: string;
  glow: string;
}> = ({ label, value, sub, icon: Icon, gradient, glow }) => (
  <div className={`relative overflow-hidden bg-white/5 border border-white/10 rounded-2xl p-5`}>
    <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10 ${glow}`} />
    <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} shadow-lg mb-3`}>
      <Icon className="w-5 h-5 text-white" />
    </div>
    <p className="text-white text-2xl font-black tracking-tight leading-none">{value}</p>
    {sub && <p className="text-slate-400 text-xs mt-0.5 font-medium">{sub}</p>}
    <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mt-2">{label}</p>
  </div>
);

const DealAnalyticsPage: React.FC = () => {
  const navigate = useNavigate();
  const { data: analytics, isLoading } = useDealAnalytics();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate('/admin/deals')}
          className="p-2 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.3)]">
              <BarChart2 className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Deal Analytics</h1>
          </div>
          <p className="text-slate-400 text-sm pl-11">
            Overall performance and revenue breakdown for all deals
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <Loader className="w-10 h-10 text-purple-400 animate-spin" />
          <span className="text-slate-400 text-sm font-medium">Loading analytics data...</span>
        </div>
      ) : !analytics ? (
        <div className="flex flex-col items-center justify-center py-32">
          <p className="text-slate-500 text-sm font-semibold">No analytics data available yet.</p>
          <p className="text-slate-600 text-xs mt-1">Create and activate deals to see performance metrics.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Deals"
              value={analytics.overall.totalDeals ?? 0}
              icon={Tag}
              gradient="from-indigo-500 to-indigo-700"
              glow="bg-indigo-500"
            />
            <StatCard
              label="Total Revenue"
              value={`${(analytics.overall.totalRevenue ?? 0).toLocaleString()}`}
              sub="PKR"
              icon={DollarSign}
              gradient="from-emerald-500 to-teal-600"
              glow="bg-emerald-500"
            />
            <StatCard
              label="Total Orders"
              value={(analytics.overall.totalOrders ?? 0).toLocaleString()}
              icon={ShoppingBag}
              gradient="from-purple-500 to-pink-600"
              glow="bg-purple-500"
            />
            <StatCard
              label="Total Profit"
              value={`${analytics.overall.totalProfit?.toLocaleString() ?? 'Unavailable'}`}
              sub="PKR"
              icon={TrendingUp}
              gradient="from-amber-500 to-orange-600"
              glow="bg-amber-500"
            />
          </div>

          {/* Deals by Status */}
          {analytics.byStatus && (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/20 flex items-center justify-center">
                  <Activity className="w-4 h-4 text-indigo-400" />
                </div>
                <h2 className="text-white font-bold text-base">Deals by Status</h2>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {['ACTIVE', 'INACTIVE', 'EXPIRED'].map(status => {
                  const colors: Record<string, string> = {
                    ACTIVE: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
                    INACTIVE: 'text-slate-400 bg-white/5 border-white/10',
                    EXPIRED: 'text-red-400 bg-red-500/10 border-red-500/20'
                  };
                  return (
                    <div key={status} className={`rounded-xl border p-4 ${colors[status]}`}>
                      <p className="text-2xl font-black">
                        {analytics.byStatus?.[status] ?? 0}
                      </p>
                      <p className="text-xs font-bold uppercase tracking-wider mt-1 opacity-80">{status}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Deals by Type */}
          {analytics.byType && (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-7 h-7 rounded-lg bg-purple-500/20 flex items-center justify-center">
                  <Award className="w-4 h-4 text-purple-400" />
                </div>
                <h2 className="text-white font-bold text-base">Deals by Type</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {['COMBO', 'PERCENTAGE', 'FIXED', 'BUY_GET', 'COUPON'].map(type => (
                  <div key={type} className="bg-white/5 border border-white/10 rounded-xl p-4">
                    <p className="text-white text-xl font-black">{analytics.byType?.[type] ?? 0}</p>
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-wide mt-1">{type.replace('_', ' ')}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Top Performing Deals */}
          {analytics.topSellingDeals && analytics.topSellingDeals.length > 0 && (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-7 h-7 rounded-lg bg-amber-500/20 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-amber-400" />
                </div>
                <h2 className="text-white font-bold text-base">Top Performing Deals</h2>
              </div>
              <div className="space-y-3">
                {analytics.topSellingDeals.slice(0, 10).map((deal: any, idx: number) => (
                  <div
                    key={deal._id}
                    className="flex items-center gap-4 p-3 bg-white/5 rounded-xl hover:bg-white/10 cursor-pointer transition-colors"
                    onClick={() => navigate(`/admin/deals/${deal._id}`)}
                  >
                    <span className="text-slate-500 font-black text-sm w-6 text-center">#{idx + 1}</span>
                    <div className="flex-1">
                      <p className="text-white font-semibold text-sm">{deal.name}</p>
                      <p className="text-slate-500 text-xs mt-0.5">{deal.type} • {deal.totalOrders ?? 0} orders</p>
                    </div>
                    <div className="text-right">
                      <p className="text-emerald-400 font-bold text-sm">{(deal.totalRevenue ?? 0).toLocaleString()} PKR</p>
                      <p className="text-slate-500 text-xs">revenue</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DealAnalyticsPage;
