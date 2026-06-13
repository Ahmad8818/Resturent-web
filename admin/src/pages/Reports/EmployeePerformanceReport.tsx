import React from 'react';
import { Users, Award, TrendingUp, Clock, AlertTriangle, Star, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { useQuery } from '@tanstack/react-query';
import api from '../../config/api';

interface EmployeePerformance {
  employee: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
  totalOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  totalItemsSold: number;
  discountsGiven: number;
  averagePrepTime: number;
  performanceScore: number;
  voidRate: number;
  discountRate: number;
}

const getScoreColor = (score: number) => {
  if (score >= 80) return 'text-emerald-400';
  if (score >= 60) return 'text-yellow-400';
  if (score >= 40) return 'text-orange-400';
  return 'text-red-400';
};

const getScoreBg = (score: number) => {
  if (score >= 80) return 'bg-emerald-500/10 border-emerald-500/30';
  if (score >= 60) return 'bg-yellow-500/10 border-yellow-500/30';
  if (score >= 40) return 'bg-orange-500/10 border-orange-500/30';
  return 'bg-red-500/10 border-red-500/30';
};

const getScoreLabel = (score: number) => {
  if (score >= 90) return 'Outstanding';
  if (score >= 80) return 'Excellent';
  if (score >= 70) return 'Very Good';
  if (score >= 60) return 'Good';
  if (score >= 50) return 'Average';
  if (score >= 40) return 'Below Average';
  return 'Needs Improvement';
};

const getRankBadge = (index: number) => {
  if (index === 0) return { emoji: '🥇', color: 'text-yellow-400', bg: 'bg-yellow-500/10' };
  if (index === 1) return { emoji: '🥈', color: 'text-slate-300', bg: 'bg-slate-500/10' };
  if (index === 2) return { emoji: '🥉', color: 'text-amber-600', bg: 'bg-amber-500/10' };
  return { emoji: `#${index + 1}`, color: 'text-slate-500', bg: 'bg-white/5' };
};

export const EmployeePerformanceReport = ({ filters }: { filters: any }) => {
  const { data: performanceData, isLoading } = useQuery({
    queryKey: ['reports', 'employee-performance', filters],
    queryFn: async () => {
      const res = await api.get('/reports/employee-performance', { params: filters });
      return res.data.data as EmployeePerformance[];
    }
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto" />
          <p className="text-slate-400 text-sm">Analyzing employee performance metrics...</p>
        </div>
      </div>
    );
  }

  if (!performanceData || performanceData.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center space-y-3">
          <Users size={48} className="text-slate-600 mx-auto" />
          <p className="text-slate-400">No employee performance data available for the selected period.</p>
        </div>
      </div>
    );
  }

  const topPerformer = performanceData[0];
  const totalTeamRevenue = performanceData.reduce((sum, e) => sum + e.totalRevenue, 0);
  const totalTeamOrders = performanceData.reduce((sum, e) => sum + e.totalOrders, 0);
  const avgTeamScore = performanceData.reduce((sum, e) => sum + e.performanceScore, 0) / performanceData.length;

  // Chart data for revenue comparison
  const revenueChartData = performanceData.slice(0, 10).map(e => ({
    name: e.employee?.name?.split(' ')[0] || 'Unknown',
    revenue: e.totalRevenue,
    orders: e.completedOrders,
    score: e.performanceScore
  }));

  // Radar chart data for top 3
  const radarData = [
    { metric: 'Revenue', ...Object.fromEntries(performanceData.slice(0, 3).map((e, i) => [`emp${i}`, Math.min(100, (e.totalRevenue / (topPerformer.totalRevenue || 1)) * 100)])) },
    { metric: 'Orders', ...Object.fromEntries(performanceData.slice(0, 3).map((e, i) => [`emp${i}`, Math.min(100, (e.totalOrders / (topPerformer.totalOrders || 1)) * 100)])) },
    { metric: 'Avg Value', ...Object.fromEntries(performanceData.slice(0, 3).map((e, i) => [`emp${i}`, Math.min(100, (e.averageOrderValue / (topPerformer.averageOrderValue || 1)) * 100)])) },
    { metric: 'Speed', ...Object.fromEntries(performanceData.slice(0, 3).map((e, i) => [`emp${i}`, Math.min(100, topPerformer.averagePrepTime > 0 ? ((topPerformer.averagePrepTime / (e.averagePrepTime || topPerformer.averagePrepTime)) * 100) : 50)])) },
    { metric: 'Low Voids', ...Object.fromEntries(performanceData.slice(0, 3).map((e, i) => [`emp${i}`, Math.max(0, 100 - (e.voidRate * 100))])) },
  ];

  const radarColors = ['#6366F1', '#EC4899', '#10B981'];

  return (
    <div className="space-y-6">

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Top Performer */}
        <div className="p-5 rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 relative overflow-hidden">
          <div className="absolute top-2 right-2 text-3xl opacity-30">🏆</div>
          <h3 className="text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Award size={14} /> Top Performer
          </h3>
          <p className="text-2xl font-bold text-white">{topPerformer.employee?.name || 'N/A'}</p>
          <p className="text-sm text-slate-400 mt-1">Score: <span className={`font-bold ${getScoreColor(topPerformer.performanceScore)}`}>{topPerformer.performanceScore?.toFixed(0)}/100</span></p>
        </div>

        {/* Team Revenue */}
        <div className="p-5 rounded-xl bg-white/5 border border-white/5">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <TrendingUp size={14} /> Team Revenue
          </h3>
          <p className="text-2xl font-bold text-emerald-400">Rs {totalTeamRevenue.toLocaleString()}</p>
          <p className="text-sm text-slate-500 mt-1">{performanceData.length} active employees</p>
        </div>

        {/* Total Orders */}
        <div className="p-5 rounded-xl bg-white/5 border border-white/5">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <BarChart3 size={14} /> Total Orders Handled
          </h3>
          <p className="text-2xl font-bold text-white">{totalTeamOrders.toLocaleString()}</p>
          <p className="text-sm text-slate-500 mt-1">Avg {(totalTeamOrders / performanceData.length).toFixed(0)} per employee</p>
        </div>

        {/* Avg Team Score */}
        <div className={`p-5 rounded-xl border ${getScoreBg(avgTeamScore)}`}>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Star size={14} /> Avg Team Score
          </h3>
          <p className={`text-2xl font-bold ${getScoreColor(avgTeamScore)}`}>{avgTeamScore.toFixed(0)}/100</p>
          <p className="text-sm text-slate-500 mt-1">{getScoreLabel(avgTeamScore)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue by Employee Chart */}
        <div className="bg-[#1A1F2C] border border-white/5 p-6 rounded-xl">
          <h3 className="text-white font-semibold mb-6 flex items-center gap-2">
            <TrendingUp size={18} className="text-indigo-400" /> Revenue by Employee
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                <XAxis dataKey="name" stroke="#888" />
                <YAxis yAxisId="left" orientation="left" stroke="#888" tickFormatter={(v) => `Rs ${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`} />
                <YAxis yAxisId="right" orientation="right" stroke="#888" />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#1A1F2C', borderColor: '#333', borderRadius: '8px' }}
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  formatter={(value: any, name: string) => [
                    name === 'Revenue (Rs)' ? `Rs ${Number(value).toLocaleString()}` : value,
                    name
                  ]}
                />
                <Legend />
                <Bar yAxisId="left" name="Revenue (Rs)" dataKey="revenue" fill="#6366F1" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="right" name="Completed Orders" dataKey="orders" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Radar Chart - Top 3 Comparison */}
        {performanceData.length >= 2 && (
          <div className="bg-[#1A1F2C] border border-white/5 p-6 rounded-xl">
            <h3 className="text-white font-semibold mb-6 flex items-center gap-2">
              <Star size={18} className="text-yellow-400" /> Top Performers Comparison
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#333" />
                  <PolarAngleAxis dataKey="metric" stroke="#888" tick={{ fill: '#888', fontSize: 12 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#444" tick={false} />
                  {performanceData.slice(0, 3).map((e, i) => (
                    <Radar
                      key={i}
                      name={e.employee?.name?.split(' ')[0] || `Emp ${i+1}`}
                      dataKey={`emp${i}`}
                      stroke={radarColors[i]}
                      fill={radarColors[i]}
                      fillOpacity={0.15}
                      strokeWidth={2}
                    />
                  ))}
                  <Legend />
                  <RechartsTooltip
                    contentStyle={{ backgroundColor: '#1A1F2C', borderColor: '#333', borderRadius: '8px' }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Performance Leaderboard Table */}
      <div className="bg-[#1A1F2C] border border-white/5 p-6 rounded-xl overflow-hidden">
        <h3 className="text-white font-semibold mb-6 flex justify-between items-center">
          <span className="flex items-center gap-2"><Users size={18} className="text-blue-400" /> Employee Performance Leaderboard</span>
          <span className="text-xs text-slate-500 font-normal">{performanceData.length} employees</span>
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="bg-white/5 text-gray-400 text-xs uppercase tracking-wider">
              <tr>
                <th className="p-3">Rank</th>
                <th className="p-3">Employee</th>
                <th className="p-3">Role</th>
                <th className="p-3 text-center">Score</th>
                <th className="p-3 text-right">Revenue</th>
                <th className="p-3 text-center">Orders</th>
                <th className="p-3 text-right">Avg Value</th>
                <th className="p-3 text-center">Items</th>
                <th className="p-3 text-center">Voids</th>
                <th className="p-3 text-right">Discounts</th>
                <th className="p-3 text-center">Avg Prep</th>
              </tr>
            </thead>
            <tbody>
              {performanceData.map((emp, idx) => {
                const rank = getRankBadge(idx);
                return (
                  <tr key={emp.employee?._id || idx} className="border-b border-white/5 hover:bg-white/5 transition">
                    <td className="p-3">
                      <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold ${rank.bg} ${rank.color}`}>
                        {rank.emoji}
                      </span>
                    </td>
                    <td className="p-3">
                      <div>
                        <p className="text-white font-medium">{emp.employee?.name || 'Unknown'}</p>
                        <p className="text-[11px] text-slate-500">{emp.employee?.email}</p>
                      </div>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        emp.employee?.role === 'admin' ? 'bg-purple-500/20 text-purple-400' :
                        emp.employee?.role === 'manager' ? 'bg-blue-500/20 text-blue-400' :
                        emp.employee?.role === 'waiter' ? 'bg-emerald-500/20 text-emerald-400' :
                        'bg-white/10 text-slate-400'
                      }`}>
                        {emp.employee?.role || 'staff'}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <span className={`text-lg font-bold ${getScoreColor(emp.performanceScore)}`}>
                          {emp.performanceScore?.toFixed(0)}
                        </span>
                        <span className={`text-[9px] font-semibold uppercase tracking-wider ${getScoreColor(emp.performanceScore)}`}>
                          {getScoreLabel(emp.performanceScore)}
                        </span>
                      </div>
                    </td>
                    <td className="p-3 text-right text-emerald-400 font-bold font-mono">Rs {emp.totalRevenue?.toLocaleString()}</td>
                    <td className="p-3 text-center">{emp.completedOrders} / {emp.totalOrders}</td>
                    <td className="p-3 text-right text-indigo-300 font-mono">Rs {emp.averageOrderValue?.toFixed(0)}</td>
                    <td className="p-3 text-center">{emp.totalItemsSold}</td>
                    <td className="p-3 text-center">
                      <span className={`font-mono ${emp.voidRate > 0.1 ? 'text-red-400' : 'text-slate-400'}`}>
                        {emp.cancelledOrders} <span className="text-[10px] text-slate-600">({(emp.voidRate * 100).toFixed(1)}%)</span>
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <span className={`font-mono ${emp.discountRate > 0.15 ? 'text-orange-400' : 'text-slate-400'}`}>
                        Rs {emp.discountsGiven?.toLocaleString()}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span className={`font-mono ${emp.averagePrepTime > 15 ? 'text-red-400' : emp.averagePrepTime > 10 ? 'text-yellow-400' : 'text-emerald-400'}`}>
                        {emp.averagePrepTime > 0 ? `${emp.averagePrepTime.toFixed(1)}m` : '—'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Performance Score Breakdown Legend */}
      <div className="bg-[#1A1F2C] border border-white/5 p-6 rounded-xl">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <AlertTriangle size={16} className="text-yellow-400" /> Performance Score Methodology
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
          <div className="p-3 rounded-lg bg-white/5">
            <p className="text-indigo-400 font-bold text-lg">30%</p>
            <p className="text-slate-400">Revenue Contribution</p>
          </div>
          <div className="p-3 rounded-lg bg-white/5">
            <p className="text-pink-400 font-bold text-lg">25%</p>
            <p className="text-slate-400">Order Volume</p>
          </div>
          <div className="p-3 rounded-lg bg-white/5">
            <p className="text-emerald-400 font-bold text-lg">20%</p>
            <p className="text-slate-400">Prep Speed</p>
          </div>
          <div className="p-3 rounded-lg bg-white/5">
            <p className="text-yellow-400 font-bold text-lg">15%</p>
            <p className="text-slate-400">Low Void Rate</p>
          </div>
          <div className="p-3 rounded-lg bg-white/5">
            <p className="text-orange-400 font-bold text-lg">10%</p>
            <p className="text-slate-400">Low Discount Ratio</p>
          </div>
        </div>
      </div>
    </div>
  );
};
