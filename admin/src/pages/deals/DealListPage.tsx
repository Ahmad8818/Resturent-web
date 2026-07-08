import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Tag, TrendingUp, Activity, Clock, BarChart2 } from 'lucide-react';
import { useDeals, useDeleteDeal, useUpdateDealStatus } from '../../hooks/deal';
// import { useDeleteDeal } from '../hooks/useDeleteDeal';
// import { useUpdateDealStatus } from '../hooks/useDealAnalytics';
import DealTable from '../../components/deals/DealTable';
import DealStatsCard from '../../components/deals/DealStatsCard';
import { usePermission } from '../../hooks/usePermission';
import { DealQueryFilters } from '../../types/deal.types';
import toast from 'react-hot-toast';


const DealListPage: React.FC = () => {
  const navigate = useNavigate();
  const { hasPermission } = usePermission();

  const [filters, setFilters] = useState<DealQueryFilters>({
    page: 1,
    limit: 10,
  });

  const { data, isLoading } = useDeals(filters);
  const { mutate: deleteDeal } = useDeleteDeal();
  const { mutate: updateStatus } = useUpdateDealStatus();

  const deals = data?.items ?? [];
  const total = data?.total ?? 0;

  const handleStatusChange = (id: string, newStatus: 'ACTIVE' | 'INACTIVE') => {
    updateStatus({ id, status: newStatus });
  };

  const handleDelete = (id: string) => {
    if (!window.confirm('Are you sure you want to delete this deal? This action cannot be undone.')) return;
    deleteDeal(id, {
      onSuccess: () => toast.success('Deal deleted successfully'),
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.3)]">
              <Tag className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Deals &amp; Offers</h1>
          </div>
          <p className="text-slate-400 text-sm pl-11">
            Manage all promotions, combo deals, and discount campaigns
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/admin/deals/analytics')}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 rounded-xl transition-all text-sm font-semibold"
          >
            <BarChart2 className="w-4 h-4" />
            Analytics
          </button>
          {hasPermission('deal.create') && (
            <button
              type="button"
              onClick={() => navigate('/admin/deals/create')}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-xl transition-all text-sm font-bold shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_30px_rgba(99,102,241,0.5)]"
            >
              <Plus className="w-4 h-4" />
              Create Deal
            </button>
          )}
        </div>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <DealStatsCard
          title="Total Deals"
          value={String(total)}
          icon={Tag}
          color="text-indigo-400"
        />
        <DealStatsCard
          title="Active Deals"
          value={String(deals.filter(d => d.status === 'ACTIVE').length)}
          icon={Activity}
          color="text-emerald-400"
        />
        <DealStatsCard
          title="Total Revenue"
          value={`PKR ${deals.reduce((s, d) => s + (d.totalRevenue || 0), 0).toLocaleString()}`}
          icon={TrendingUp}
          color="text-purple-400"
        />
        <DealStatsCard
          title="Expiring Soon"
          value={String(
            deals.filter(d => {
              if (!d.endDate) return false;
              const daysLeft = Math.ceil((new Date(d.endDate).getTime() - Date.now()) / 86400000);
              return daysLeft >= 0 && daysLeft <= 7;
            }).length
          )}
          icon={Clock}
          color="text-amber-400"
        />
      </div>

      {/* Main Data Table */}
      <DealTable
        deals={deals}
        total={total}
        isLoading={isLoading}
        filters={filters}
        onFilterChange={setFilters}
        onStatusChange={handleStatusChange}
        onDelete={handleDelete}
        onViewDetails={(id) => navigate(`/admin/deals/${id}`)}
        onEdit={(id) => navigate(`/admin/deals/${id}/edit`)}
      />
    </div>
  );
};

export default DealListPage;
