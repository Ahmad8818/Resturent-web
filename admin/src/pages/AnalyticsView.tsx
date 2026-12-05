import React from 'react';
import { GlassCard } from '../components/ui/Cards';
import { useBranch } from '../context/BranchContext';
import { useAnalyticsOverview } from '../hooks/analytics';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer
} from 'recharts';

export const AnalyticsView = () => {
  const { selectedBranchId } = useBranch();
  const branchId = selectedBranchId === 'all' ? undefined : selectedBranchId;
  const analytics = useAnalyticsOverview({ branchId });
  const chartData = analytics.data?.chartData ?? [];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <h1 className="text-2xl font-bold text-white">Advanced Analytics</h1>

      {!branchId ? <p role="status" className="text-gray-300">Select a branch to view its analytics.</p>
        : analytics.isPending ? <p role="status" className="text-gray-300">Loading branch analytics…</p>
        : analytics.isError ? <p role="alert" className="text-red-300">Could not load branch analytics. <button type="button" className="underline" onClick={() => void analytics.refetch()}>Try again</button></p>
        : !chartData.some(day => day.orders > 0) ? <p role="status" className="text-gray-300">No paid, completed orders in the last seven days.</p>
        : <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Bar Chart */}
        <GlassCard className="p-6">
          <h2 className="text-lg font-semibold text-white mb-6">Revenue, last 7 days (PKR)</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
                <RechartsTooltip cursor={{ fill: '#ffffff05' }} contentStyle={{ backgroundColor: '#1A1F2C', borderColor: '#ffffff10', borderRadius: '8px', color: '#fff' }} />
                <Bar dataKey="revenue" fill="#818CF8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Orders Line Chart */}
        <GlassCard className="p-6">
          <h2 className="text-lg font-semibold text-white mb-6">Paid, completed orders</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 20, right: 30, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" tickLine={false} axisLine={false} allowDecimals={false} />
                <RechartsTooltip contentStyle={{ backgroundColor: '#1A1F2C', borderColor: '#ffffff10', borderRadius: '8px', color: '#fff' }} />
                <Line type="monotone" dataKey="orders" stroke="#EC4899" strokeWidth={3} dot={{ fill: '#1A1F2C', stroke: '#EC4899', strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>}
    </div>
  );
};
