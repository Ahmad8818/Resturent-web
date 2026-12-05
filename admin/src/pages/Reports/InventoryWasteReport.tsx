import React from 'react';
import { Package, AlertTriangle, Trash2, Download } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { useQuery } from '@tanstack/react-query';
import api from '../../config/api';

export const InventoryWasteReport = ({ filters }: { filters: any }) => {
  const { data: wasteRows = [], isLoading: isLoadingWaste } = useQuery({
    queryKey: ['reports', 'waste', filters],
    queryFn: async () => {
      const res = await api.get<{ data: { timestamp: string; costLoss: number }[] }>('/reports/waste-report', { params: filters });
      return res.data.data;
    }
  });

  const { data: parLevels, isLoading: isLoadingPar } = useQuery({
    queryKey: ['reports', 'par-levels'], // No date filters needed for live stock
    queryFn: async () => {
      const res = await api.get('/reports/par-levels');
      return res.data.data;
    }
  });

  if (isLoadingWaste || isLoadingPar) return <div className="p-8 text-white">Loading Inventory Intel...</div>;

  const losses = new Map<string, number>();
  let totalWasteLoss = 0;
  for (const row of wasteRows) {
    const day = row.timestamp.slice(0, 10);
    losses.set(day, (losses.get(day) ?? 0) + row.costLoss);
    totalWasteLoss += row.costLoss;
  }
  const timeline = [...losses].sort(([a], [b]) => a.localeCompare(b)).map(([date, dailyLoss]) => ({ date, dailyLoss }));

  return (
    <div className="space-y-6">
      {/* Metrics Header */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-red-500/10 border border-red-500/30 p-6 rounded-xl">
          <h3 className="text-red-400 font-bold mb-2 flex items-center gap-2">
            <Trash2 size={20} /> Total Waste & Shrinkage Loss
          </h3>
          <p className="text-4xl text-white font-mono">Rs {totalWasteLoss.toFixed(2)}</p>
        </div>
        <div className="bg-orange-500/10 border border-orange-500/30 p-6 rounded-xl">
          <h3 className="text-orange-400 font-bold mb-2 flex items-center gap-2">
            <AlertTriangle size={20} /> Critical Par Level Alerts
          </h3>
          <p className="text-4xl text-white font-mono">{parLevels?.length || 0} Items</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Waste Timeline Chart */}
        <div className="bg-[#1A1F2C] border border-white/5 p-6 rounded-xl">
          <h3 className="text-white font-semibold mb-6">30-Day Waste Valuation</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeline}>
                <defs>
                  <linearGradient id="colorLoss" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                <XAxis dataKey="date" stroke="#888" tick={{ fontSize: 12 }} />
                <YAxis stroke="#888" tickFormatter={(value) => `Rs ${value}`} />
                <RechartsTooltip contentStyle={{ backgroundColor: '#1A1F2C', borderColor: '#333' }} />
                <Area type="monotone" dataKey="dailyLoss" stroke="#EF4444" fillOpacity={1} fill="url(#colorLoss)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Par Level Alerts Table */}
        <div className="bg-[#1A1F2C] border border-white/5 p-6 rounded-xl overflow-hidden">
          <h3 className="text-white font-semibold mb-6 flex justify-between items-center">
            <span className="flex items-center gap-2"><Package size={18} className="text-orange-400" /> Restock Action Required</span>
            <button className="flex items-center gap-2 text-sm bg-white/10 px-3 py-1 rounded hover:bg-white/20 transition text-white">
              <Download size={14} /> Reorder Sheet
            </button>
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-300">
              <thead className="bg-white/5 text-gray-400">
                <tr>
                  <th className="p-3">SKU / Item</th>
                  <th className="p-3">Available</th>
                  <th className="p-3">Min Par</th>
                  <th className="p-3">Est. Restock Cost</th>
                </tr>
              </thead>
              <tbody>
             {parLevels?.map((item: any, idx: number) => (
  <tr key={idx} className="border-b border-white/5 bg-red-500/5">
    <td className="p-3">
      <span className="block text-white font-medium">{item.name}</span>
      <span className="text-xs text-gray-500">{item.sku}</span>
    </td>
    <td className="p-3 font-bold text-red-400">
      {item.availableQuantity} {item.unit}
    </td>
    <td className="p-3 text-gray-400">{item.minThreshold} {item.unit}</td>
    {/* Safe evaluation wrapper added below */}
    <td className="p-3 text-orange-300">Rs {(item.reorderCostEstimate || 0).toFixed(2)}</td>
  </tr>
))}
                {parLevels?.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-6 text-center text-gray-500">All inventory levels are healthy.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};


