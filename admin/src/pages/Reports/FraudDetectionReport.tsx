import React from 'react';
import { ShieldAlert, Download, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useQuery } from '@tanstack/react-query';
import api from '../../config/api';

export const FraudDetectionReport = ({ filters }: { filters: any }) => {
  const { data: voidRefundData, isLoading } = useQuery({
    queryKey: ['reports', 'void-refund', filters],
    queryFn: async () => {
      const res = await api.get('/reports/void-refund-analysis', { params: filters });
      return res.data.data;
    }
  });

  if (isLoading) return <div className="p-8 text-white">Loading Fraud Intel...</div>;

  return (
    <div className="space-y-6">
      {/* Metrics Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-red-500/10 border border-red-500/30 p-6 rounded-xl">
          <h3 className="text-red-400 font-bold mb-2 flex items-center gap-2">
            <ShieldAlert size={20} /> High Risk Employees
          </h3>
          <p className="text-4xl text-white">
            {voidRefundData?.employeeStats?.filter((s: any) => s.isFlagged).length || 0}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Voids by Employee Chart */}
        <div className="bg-[#1A1F2C] border border-white/5 p-6 rounded-xl">
          <h3 className="text-white font-semibold mb-6">Voids per Employee</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={voidRefundData?.employeeStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="employee.name" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip contentStyle={{ backgroundColor: '#1A1F2C', borderColor: '#333' }} />
                <Bar dataKey="voidCount" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Flagged Employees Data Table */}
        <div className="bg-[#1A1F2C] border border-white/5 p-6 rounded-xl overflow-hidden">
          <h3 className="text-white font-semibold mb-6 flex justify-between items-center">
            Suspicious Activity Log
            <button className="flex items-center gap-2 text-sm bg-white/10 px-3 py-1 rounded hover:bg-white/20 transition text-white">
              <Download size={14} /> Export CSV
            </button>
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-300">
              <thead className="bg-white/5 text-gray-400">
                <tr>
                  <th className="p-3">Employee</th>
                  <th className="p-3">Voids</th>
                  <th className="p-3">Void Loss (Rs)</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {voidRefundData?.employeeStats?.map((stat: any, idx: number) => (
                  <tr key={idx} className="border-b border-white/5">
                    <td className="p-3 font-medium text-white">{stat.employee?.name}</td>
                    <td className="p-3">{stat.voidCount}</td>
                    <td className="p-3">Rs {stat.voidAmount.toFixed(2)}</td>
                    <td className="p-3">
                      {stat.isFlagged ? (
                        <span className="flex items-center gap-1 text-red-400 bg-red-400/10 px-2 py-1 rounded-full w-max text-xs">
                          <AlertTriangle size={12} /> High Alert
                        </span>
                      ) : (
                        <span className="text-green-400">Normal</span>
                      )}
                    </td>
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
