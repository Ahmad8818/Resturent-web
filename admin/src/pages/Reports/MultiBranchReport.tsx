import React from 'react';
import { Map, Trophy, ArrowUpRight, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from 'recharts';
import { useQuery } from '@tanstack/react-query';
import api from '../../config/api';

export const MultiBranchReport = ({ filters }: { filters: any }) => {
  const { data: branchData, isLoading } = useQuery({
    queryKey: ['reports', 'multi-branch', filters],
    queryFn: async () => {
      const res = await api.get('/reports/multi-branch', { params: filters });
      return res.data.data;
    }
  });

  if (isLoading) return <div className="p-8 text-white">Loading Regional Analytics...</div>;

  const topBranch = branchData && branchData.length > 0 ? branchData[0] : null;

  return (
    <div className="space-y-6">
      {/* Metrics Header */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-emerald-500/10 border border-emerald-500/30 p-6 rounded-xl">
          <h3 className="text-emerald-400 font-bold mb-2 flex items-center gap-2">
            <Trophy size={20} /> Top Performing Branch
          </h3>
          <p className="text-3xl text-white font-semibold">
            {topBranch ? topBranch.branch?.name : 'N/A'}
          </p>
          <p className="text-sm text-gray-400 mt-1 flex items-center gap-1">
            <ArrowUpRight size={14} className="text-emerald-400" /> Rs {topBranch?.netSales?.toFixed(2)} Net Sales
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Multi-Branch Comparison Chart */}
        <div className="bg-[#1A1F2C] border border-white/5 p-6 rounded-xl">
          <h3 className="text-white font-semibold mb-6 flex items-center gap-2">
            <Map size={18} className="text-indigo-400" /> Regional Sales Comparison
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                <XAxis dataKey="branch.name" stroke="#888" />
                <YAxis yAxisId="left" orientation="left" stroke="#888" tickFormatter={(v) => `Rs ${v/1000}k`} />
                <YAxis yAxisId="right" orientation="right" stroke="#888" />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#1A1F2C', borderColor: '#333' }}
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                />
                <Legend />
                <Bar yAxisId="left" name="Net Sales (Rs)" dataKey="netSales" fill="#6366F1" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="right" name="Total Orders" dataKey="totalOrders" fill="#EC4899" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Multi-Branch Leaderboard Table */}
        <div className="bg-[#1A1F2C] border border-white/5 p-6 rounded-xl overflow-hidden">
          <h3 className="text-white font-semibold mb-6 flex justify-between items-center">
            <span className="flex items-center gap-2"><Activity size={18} className="text-blue-400" /> Branch Leaderboard</span>
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-300">
              <thead className="bg-white/5 text-gray-400">
                <tr>
                  <th className="p-3">Rank</th>
                  <th className="p-3">Branch Name</th>
                  <th className="p-3">Location</th>
                  <th className="p-3">Total Orders</th>
                  <th className="p-3">Avg Ticket</th>
                  <th className="p-3">Discounts</th>
                  <th className="p-3">Net Sales</th>
                </tr>
              </thead>
              <tbody>
                {branchData?.map((stat: any, idx: number) => (
                  <tr key={idx} className="border-b border-white/5 hover:bg-white/5 transition">
                    <td className="p-3 text-gray-500 font-mono">#{idx + 1}</td>
                    <td className="p-3 text-white font-medium">{stat.branch?.name}</td>
                    <td className="p-3">{stat.branch?.city}</td>
                    <td className="p-3">{stat.totalOrders}</td>
                    <td className="p-3 text-indigo-300 font-medium">Rs {stat.averageTicket?.toFixed(2)}</td>
                    <td className="p-3 text-red-400">Rs {stat.totalDiscounts?.toFixed(2)}</td>
                    <td className="p-3 text-emerald-400 font-bold">Rs {stat.netSales?.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
