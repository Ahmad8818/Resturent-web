import React, { useState } from 'react';
import { IDeal, DealType, DealStatus } from '../../types/deal.types';
import { usePermission } from '../../hooks/usePermission';
import DealStatusBadge from './DealStatusBadge';
import { Edit2, Eye, Trash2, Search, Filter, Calendar, ToggleLeft, ToggleRight, Loader } from 'lucide-react';
import { useBranchesQuery } from '../../hooks/branch';

interface DealTableProps {
  deals: IDeal[];
  total: number;
  isLoading: boolean;
  filters: any;
  onFilterChange: (newFilters: any) => void;
  onStatusChange: (id: string, newStatus: 'ACTIVE' | 'INACTIVE') => void;
  onDelete: (id: string) => void;
  onViewDetails: (id: string) => void;
  onEdit: (id: string) => void;
}

export const DealTable: React.FC<DealTableProps> = ({
  deals,
  total,
  isLoading,
  filters,
  onFilterChange,
  onStatusChange,
  onDelete,
  onViewDetails,
  onEdit
}) => {
  const { hasPermission } = usePermission();
  const { data: branches = [] } = useBranchesQuery();
  const [selectedDeals, setSelectedDeals] = useState<string[]>([]);

  // Local state for search & date inputs
  const [searchVal, setSearchVal] = useState(filters.search || '');
  const [startDateVal, setStartDateVal] = useState(filters.startDate || '');
  const [endDateVal, setEndDateVal] = useState(filters.endDate || '');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFilterChange({ ...filters, search: searchVal, page: 1 });
  };

  const handleApplyDateFilter = () => {
    onFilterChange({ ...filters, startDate: startDateVal, endDate: endDateVal, page: 1 });
  };

  const handleClearDateFilter = () => {
    setStartDateVal('');
    setEndDateVal('');
    onFilterChange({ ...filters, startDate: '', endDate: '', page: 1 });
  };

  const handleToggleSelectAll = () => {
    if (selectedDeals.length === deals.length) {
      setSelectedDeals([]);
    } else {
      setSelectedDeals(deals.map(d => d._id));
    }
  };

  const handleToggleSelectDeal = (id: string) => {
    if (selectedDeals.includes(id)) {
      setSelectedDeals(selectedDeals.filter(x => x !== id));
    } else {
      setSelectedDeals([...selectedDeals, id]);
    }
  };

  // Bulk operations
  const handleBulkStatusChange = (status: 'ACTIVE' | 'INACTIVE') => {
    selectedDeals.forEach(id => {
      onStatusChange(id, status);
    });
    setSelectedDeals([]);
  };

  const totalPages = Math.ceil(total / (filters.limit || 10));

  return (
    <div className="space-y-4">
      {/* Search & Filtering Panel */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row gap-4 justify-between">
          {/* Search Form */}
          <form onSubmit={handleSearchSubmit} className="flex gap-2 max-w-md w-full">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 w-5 h-5 text-zinc-500" />
              <input
                type="text"
                placeholder="Search deals by name or description..."
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                className="w-full bg-zinc-950 text-white pl-10 pr-4 py-2 rounded-lg border border-zinc-800 focus:border-primary outline-none text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-zinc-850 hover:bg-zinc-800 text-white rounded-lg border border-zinc-800 transition-colors text-sm font-semibold"
            >
              Search
            </button>
          </form>

          {/* Quick Filters */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Branch Filter */}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-zinc-500" />
              <select
                value={filters.branchId || ''}
                onChange={(e) => onFilterChange({ ...filters, branchId: e.target.value || undefined, page: 1 })}
                className="bg-zinc-950 text-zinc-300 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs focus:border-primary outline-none"
              >
                <option value="">All Branches</option>
                {branches.map(b => (
                  <option key={b._id} value={b._id}>{b.name}</option>
                ))}
              </select>
            </div>

            {/* Deal Type Filter */}
            <select
              value={filters.type || ''}
              onChange={(e) => onFilterChange({ ...filters, type: e.target.value || undefined, page: 1 })}
              className="bg-zinc-950 text-zinc-300 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs focus:border-primary outline-none"
            >
              <option value="">All Types</option>
              <option value="COMBO">Combo Deal</option>
              <option value="PERCENTAGE">Percentage Discount</option>
              <option value="FIXED">Fixed Discount</option>
              <option value="BUY_GET">Buy X Get Y</option>
              <option value="COUPON">Coupon Based</option>
            </select>

            {/* Status Filter */}
            <select
              value={filters.status || ''}
              onChange={(e) => onFilterChange({ ...filters, status: e.target.value || undefined, page: 1 })}
              className="bg-zinc-950 text-zinc-300 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs focus:border-primary outline-none"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="EXPIRED">Expired</option>
            </select>
          </div>
        </div>

        {/* Date Filter Row */}
        <div className="flex flex-wrap items-center gap-3 border-t border-zinc-800/80 pt-4">
          <span className="text-zinc-500 text-xs font-semibold flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            <span>Date Range:</span>
          </span>
          <input
            type="date"
            value={startDateVal}
            onChange={(e) => setStartDateVal(e.target.value)}
            className="bg-zinc-950 text-zinc-300 border border-zinc-800 rounded-lg px-2.5 py-1 text-xs focus:border-primary outline-none"
          />
          <span className="text-zinc-600 text-xs">to</span>
          <input
            type="date"
            value={endDateVal}
            onChange={(e) => setEndDateVal(e.target.value)}
            className="bg-zinc-950 text-zinc-300 border border-zinc-800 rounded-lg px-2.5 py-1 text-xs focus:border-primary outline-none"
          />
          <button
            type="button"
            onClick={handleApplyDateFilter}
            className="px-2.5 py-1.5 bg-primary/20 text-primary border border-primary/20 rounded-lg hover:bg-primary/30 transition-colors text-xs font-semibold"
          >
            Apply
          </button>
          {(startDateVal || endDateVal) && (
            <button
              type="button"
              onClick={handleClearDateFilter}
              className="px-2.5 py-1.5 bg-zinc-800 text-zinc-400 border border-zinc-700/80 rounded-lg hover:text-white transition-colors text-xs font-semibold"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Bulk Actions Panel */}
      {selectedDeals.length > 0 && hasPermission('deal.activate') && (
        <div className="flex items-center justify-between p-4 bg-zinc-900 border border-zinc-800 rounded-xl">
          <span className="text-zinc-400 text-xs font-semibold">
            {selectedDeals.length} deals selected
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleBulkStatusChange('ACTIVE')}
              className="px-3 py-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 rounded-lg transition-colors text-xs font-bold"
            >
              Activate Selected
            </button>
            <button
              type="button"
              onClick={() => handleBulkStatusChange('INACTIVE')}
              className="px-3 py-1.5 bg-zinc-800 text-zinc-400 border border-zinc-700 hover:text-white rounded-lg transition-colors text-xs font-bold"
            >
              Deactivate Selected
            </button>
          </div>
        </div>
      )}

      {/* Main Table Content */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="py-20 text-center flex flex-col items-center justify-center gap-3">
            <Loader className="w-8 h-8 text-primary animate-spin" />
            <span className="text-zinc-500 text-sm font-medium">Fetching deals list...</span>
          </div>
        ) : deals.length === 0 ? (
          <div className="py-20 text-center flex flex-col items-center justify-center">
            <p className="text-zinc-500 text-sm font-semibold">No deals found matching the criteria</p>
            <p className="text-zinc-650 text-xs mt-1">Try relaxing filters or search terms.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-800/80 bg-zinc-950/40">
                  <th className="p-4 w-12 text-center">
                    <input
                      type="checkbox"
                      checked={selectedDeals.length === deals.length}
                      onChange={handleToggleSelectAll}
                      className="rounded border-zinc-700 bg-zinc-800 text-primary focus:ring-0 w-4 h-4"
                    />
                  </th>
                  <th className="p-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Deal Name</th>
                  <th className="p-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Type</th>
                  <th className="p-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Branches</th>
                  <th className="p-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Selling Price</th>
                  <th className="p-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Est. Margin</th>
                  <th className="p-4 text-xs font-bold text-zinc-400 uppercase tracking-wider text-center">Usage</th>
                  <th className="p-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Status</th>
                  <th className="p-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Created At</th>
                  <th className="p-4 text-xs font-bold text-zinc-400 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {deals.map((deal) => {
                  const isChecked = selectedDeals.includes(deal._id);
                  const formattedDate = new Date(deal.createdAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  });

                  return (
                    <tr
                      key={deal._id}
                      className="border-b border-zinc-800/60 hover:bg-zinc-850/30 transition-colors"
                    >
                      <td className="p-4 text-center">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleSelectDeal(deal._id)}
                          className="rounded border-zinc-700 bg-zinc-800 text-primary focus:ring-0 w-4 h-4"
                        />
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {deal.image?.url ? (
                            <img
                              src={deal.image.url}
                              alt={deal.name}
                              className="w-9 h-9 object-cover rounded-lg bg-zinc-850 border border-zinc-800"
                            />
                          ) : (
                            <div className="w-9 h-9 bg-zinc-800 rounded-lg flex items-center justify-center text-zinc-500 text-xs font-semibold">
                              N/A
                            </div>
                          )}
                          <div>
                            <h5 className="text-white font-semibold text-sm leading-snug">{deal.name}</h5>
                            <p className="text-zinc-500 text-xs truncate max-w-[200px] mt-0.5">{deal.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-zinc-800 text-zinc-300 border border-zinc-750">
                          {deal.type}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="text-zinc-300 text-xs font-medium">
                          {deal.branchIds?.length === branches.length ? 'All Branches' : `${deal.branchIds?.length || 0} Branches`}
                        </span>
                      </td>
                      <td className="p-4 text-sm font-semibold text-white">
                        {deal.sellingPrice.toLocaleString()} PKR
                      </td>
                      <td className="p-4">
                        {deal.profitPercentage === undefined ? '—' : (
                          <span className={`text-xs font-bold ${deal.profitPercentage < 15 ? 'text-amber-400' : 'text-emerald-400'}`}>
                            {deal.profitPercentage.toFixed(0)}%
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-center text-zinc-300 text-sm font-bold">{deal.totalUsed}</td>
                      <td className="p-4">
                        <DealStatusBadge status={deal.status} />
                      </td>
                      <td className="p-4 text-zinc-500 text-xs font-medium">{formattedDate}</td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          {/* Toggle Status switch (Activate) */}
                          {hasPermission('deal.activate') && (
                            <button
                              type="button"
                              onClick={() => onStatusChange(deal._id, deal.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE')}
                              title={deal.status === 'ACTIVE' ? 'Deactivate Deal' : 'Activate Deal'}
                              className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-lg transition-colors"
                            >
                              {deal.status === 'ACTIVE' ? (
                                <ToggleRight className="w-5 h-5 text-emerald-400" />
                              ) : (
                                <ToggleLeft className="w-5 h-5 text-zinc-500" />
                              )}
                            </button>
                          )}

                          {/* View details */}
                          <button
                            type="button"
                            onClick={() => onViewDetails(deal._id)}
                            title="View Details"
                            className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-lg transition-colors"
                          >
                            <Eye className="w-4.5 h-4.5" />
                          </button>

                          {/* Edit Deal */}
                          {hasPermission('deal.update') && (
                            <button
                              type="button"
                              onClick={() => onEdit(deal._id)}
                              title="Edit Deal"
                              className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-lg transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          )}

                          {/* Delete Deal */}
                          {hasPermission('deal.delete') && (
                            <button
                              type="button"
                              onClick={() => onDelete(deal._id)}
                              title="Delete Deal"
                              className="p-1.5 hover:bg-rose-500/10 text-zinc-500 hover:text-rose-450 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Controls */}
        {deals.length > 0 && (
          <div className="flex items-center justify-between border-t border-zinc-800/80 p-4 bg-zinc-950/20">
            <span className="text-zinc-500 text-xs font-semibold">
              Showing page {filters.page} of {totalPages || 1}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={filters.page <= 1}
                onClick={() => onFilterChange({ ...filters, page: filters.page - 1 })}
                className="px-3 py-1.5 bg-zinc-850 hover:bg-zinc-800 disabled:opacity-40 disabled:hover:bg-zinc-850 text-white rounded-lg border border-zinc-800 transition-colors text-xs font-semibold"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={filters.page >= totalPages}
                onClick={() => onFilterChange({ ...filters, page: filters.page + 1 })}
                className="px-3 py-1.5 bg-zinc-850 hover:bg-zinc-800 disabled:opacity-40 disabled:hover:bg-zinc-850 text-white rounded-lg border border-zinc-800 transition-colors text-xs font-semibold"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default DealTable;
