import React from 'react';
import { Users, Download, Percent, Utensils } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useQuery } from '@tanstack/react-query';
import api from '../../config/api';

export const PaymentSalesAnalysis = ({ filters }: { filters: any }) => {
  const { data: orderTypeData, isLoading: isLoadingOrders } = useQuery({
    queryKey: ['reports', 'order-types', filters],
    queryFn: async () => {
      const res = await api.get('/reports/order-type-analysis', { params: filters });
      return res.data.data;
    }
  });

  const { data: employeeData, isLoading: isLoadingEmployees } = useQuery({
    queryKey: ['reports', 'employee-financial', filters],
    queryFn: async () => {
      const res = await api.get('/reports/employee-financial', { params: filters });
      return res.data.data;
    }
  });

  const PIE_COLORS = ['#6366F1', '#EC4899', '#10B981'];

  if (isLoadingOrders || isLoadingEmployees) return <div className="p-8 text-white">Loading Financials...</div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Order Type Channel Analysis */}
        <div className="bg-[#1A1F2C] border border-white/5 p-6 rounded-xl">
          <h3 className="text-white font-semibold mb-6 flex items-center gap-2">
            <Utensils size={18} className="text-indigo-400" /> Channel Sales Analysis
          </h3>
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="h-48 w-full md:w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={orderTypeData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="netSales"
                    nameKey="channel"
                  >
                    {orderTypeData?.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#1A1F2C', borderColor: '#333' }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full md:w-1/2 space-y-4">
               {orderTypeData?.map((channel: any) => (
                 <div key={channel.channel} className="bg-white/5 p-3 rounded-lg">
                   <p className="text-sm text-gray-400 uppercase">{channel.channel}</p>
                 {/* Safe fallback for netSales */}
<p className="text-xl font-bold text-white">Rs {(channel.netSales || 0).toFixed(2)}</p>
{channel.channel === 'online' && (
  <p className="text-xs text-red-400 mt-1 flex items-center gap-1">
    {/* Safe fallback for estimatedCommissions */}
    <Percent size={10} /> Est. Commission: Rs {(channel.estimatedCommissions || 0).toFixed(2)}
  </p>
)}
                 </div>
               ))}
            </div>
          </div>
        </div>

        {/* Employee Financial Table */}
        <div className="bg-[#1A1F2C] border border-white/5 p-6 rounded-xl overflow-hidden">
          <h3 className="text-white font-semibold mb-6 flex justify-between items-center">
            <span className="flex items-center gap-2"><Users size={18} className="text-pink-400" /> Employee Reconciliation</span>
            <button className="flex items-center gap-2 text-sm bg-white/10 px-3 py-1 rounded hover:bg-white/20 transition text-white">
              <Download size={14} /> Export
            </button>
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-300">
              <thead className="bg-white/5 text-gray-400">
                <tr>
                  <th className="p-3">Server</th>
                  <th className="p-3">Checks</th>
                  <th className="p-3">Net Sales</th>
                  <th className="p-3">Cash (Rs)</th>
                  <th className="p-3">Card (Rs)</th>
                </tr>
              </thead>
              <tbody>
                {employeeData?.map((stat: any, idx: number) => (
                  <tr key={idx} className="border-b border-white/5 hover:bg-white/5 transition">
                    <td className="p-3 font-medium text-white">{stat.employee?.name}</td>
                    <td className="p-3">{stat.openedChecks}</td>
                    <td className="p-3 text-green-400 font-medium">Rs {stat.totalSales.toFixed(2)}</td>
                    <td className="p-3">Rs {stat.tenders.cash.toFixed(2)}</td>
                    <td className="p-3">Rs {stat.tenders.card.toFixed(2)}</td>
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
