import React, { useState, useEffect } from 'react';
import { Search, Filter, History, Info, RefreshCw, AlertTriangle, TrendingUp, TrendingDown, ClipboardList } from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { Alert } from '../components/Alert';
import { IStockLog, IInventoryItem } from '../types';
import stockService from '../services/stockService';
import inventoryService from '../services/inventoryService';

export const StockLogsView = () => {
  const [logs, setLogs] = useState<IStockLog[]>([]);
  const [inventoryItems, setInventoryItems] = useState<IInventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters state
  const [filterType, setFilterType] = useState<'' | 'IN' | 'OUT'>('');
  const [filterSource, setFilterSource] = useState<'' | 'ORDER' | 'MANUAL' | 'WASTAGE' | 'PURCHASE'>('');
  const [filterItemId, setFilterItemId] = useState<string>('');

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const [logList, itemList] = await Promise.all([
        stockService.getStockLogs({
          type: filterType || undefined,
          source: filterSource || undefined,
          itemId: filterItemId || undefined,
        }),
        inventoryService.getInventoryItems(),
      ]);

      setLogs(logList);
      setInventoryItems(itemList);
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.message || 'Failed to fetch stock logs.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filterType, filterSource, filterItemId]);

  // Aggregate stats
  const totalAdjustments = logs.length;
  const inFlowCount = logs.filter(l => l.type === 'IN').length;
  const outFlowCount = logs.filter(l => l.type === 'OUT').length;
  const wastageCount = logs.filter(l => l.source === 'WASTAGE').length;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Stock Movements Ledger</h1>
          <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            Audit trail of all ingredient stock additions, usage, deductions, and wastage events.
          </p>
        </div>
        <button
          onClick={loadData}
          className="flex items-center px-3 py-2 bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 rounded-xl text-xs font-semibold transition-all duration-200"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-5 flex items-center justify-between border-white/5 bg-white/[0.02]">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Records</p>
            <p className="text-3xl font-bold text-white mt-1">{totalAdjustments}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
            <History className="w-6 h-6" />
          </div>
        </GlassCard>

        <GlassCard className="p-5 flex items-center justify-between border-white/5 bg-white/[0.02]">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Stock Additions (IN)</p>
            <p className="text-3xl font-bold text-emerald-400 mt-1">{inFlowCount}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
            <TrendingUp className="w-6 h-6" />
          </div>
        </GlassCard>

        <GlassCard className="p-5 flex items-center justify-between border-white/5 bg-white/[0.02]">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Stock Deductions (OUT)</p>
            <p className="text-3xl font-bold text-rose-400 mt-1">{outFlowCount}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400 border border-rose-500/20">
            <TrendingDown className="w-6 h-6" />
          </div>
        </GlassCard>

        <GlassCard className="p-5 flex items-center justify-between border-white/5 bg-white/[0.02]">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Wastage Events</p>
            <p className="text-3xl font-bold text-amber-500 mt-1">{wastageCount}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 border border-amber-500/20">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </GlassCard>
      </div>

      {error && <Alert type="error" message={error} />}

      {/* Filters Bar */}
      <GlassCard className="p-5 border-white/5 bg-white/[0.02] flex flex-col md:flex-row gap-4 items-stretch md:items-center">
        <div className="flex-1 flex flex-col sm:flex-row gap-4">
          {/* Ingredient select */}
          <div className="flex-1">
            <label className="block text-xxs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Ingredient</label>
            <select
              value={filterItemId}
              onChange={(e) => setFilterItemId(e.target.value)}
              className="w-full bg-[#111827] border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors h-[40px]"
            >
              <option value="">All Ingredients</option>
              {inventoryItems.map((inv) => (
                <option key={inv._id} value={inv._id}>
                  {inv.name}
                </option>
              ))}
            </select>
          </div>

          {/* Type Select */}
          <div className="w-full sm:w-44">
            <label className="block text-xxs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Movement Type</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="w-full bg-[#111827] border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors h-[40px]"
            >
              <option value="">All Types</option>
              <option value="IN">IN (Stock Added)</option>
              <option value="OUT">OUT (Stock Deducted)</option>
            </select>
          </div>

          {/* Source Select */}
          <div className="w-full sm:w-44">
            <label className="block text-xxs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Source Reason</label>
            <select
              value={filterSource}
              onChange={(e) => setFilterSource(e.target.value as any)}
              className="w-full bg-[#111827] border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors h-[40px]"
            >
              <option value="">All Sources</option>
              <option value="ORDER">ORDER (Customer checkout)</option>
              <option value="MANUAL">MANUAL (Staff adjustment)</option>
              <option value="WASTAGE">WASTAGE (Damaged / Spoiled)</option>
              <option value="PURCHASE">PURCHASE (Restocked)</option>
            </select>
          </div>
        </div>
      </GlassCard>

      {/* Logs Table */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <GlassCard key={i} className="h-16 animate-pulse bg-white/5 border-none">
              <div />
            </GlassCard>
          ))}
        </div>
      ) : logs.length > 0 ? (
        <GlassCard className="overflow-hidden border-white/5 bg-white/[0.01]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-gray-400 text-xs font-semibold uppercase tracking-wider">
                  <th className="px-6 py-4">Ingredient</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Quantity</th>
                  <th className="px-6 py-4">Source</th>
                  <th className="px-6 py-4">Handled By</th>
                  <th className="px-6 py-4 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {logs.map((log) => {
                  const item = log.itemId as any;
                  const creator = log.createdBy as any;
                  const isIncoming = log.type === 'IN';

                  return (
                    <tr key={log._id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-semibold text-white">{item?.name || 'Unknown Ingredient'}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xxs font-bold ${
                          isIncoming 
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {log.type}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`font-mono font-bold ${isIncoming ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {isIncoming ? '+' : '-'}{log.quantity.toFixed(3)} <span className="text-xs text-gray-500 font-normal">{item?.unit}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-300 font-medium">{log.source}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-gray-300 font-medium">{creator?.name || 'System'}</p>
                          <p className="text-xxs text-gray-500 mt-0.5 font-medium">{creator?.role}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right text-gray-400 font-mono text-xs">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </GlassCard>
      ) : (
        <GlassCard className="p-12 text-center border-white/5 bg-white/[0.01]">
          <p className="text-gray-400">No stock logs match the selected filters.</p>
        </GlassCard>
      )}
    </div>
  );
};
export default StockLogsView;
