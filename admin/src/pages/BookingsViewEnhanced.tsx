import React, { useState } from 'react';
import { Calendar, Filter, Download, TrendingUp, Clock, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { SearchFilter, FilterSelect } from '../components/Filters';
import { Alert } from '../components/Alert';
import { Button } from '../components/ui/Button';
import { AdminBookingsGrid } from '../components/BookingComponents';
import { BookingStatus, ITableBooking } from '../types/booking';
import { useFilteredBookings } from '../hooks/booking';

export const BookingsViewEnhanced = () => {
  const [statusFilter, setStatusFilter] = useState<BookingStatus | ''>('');
  const [branchFilter, setBranchFilter] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'calendar'>('grid');
  const [dateRangeFilter, setDateRangeFilter] = useState<{ from: string; to: string }>({
    from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    to: new Date().toISOString().split('T')[0],
  });

  // ─── Queries ──────────────────────────────────────────────────────────────
  const { data: response, isLoading, error } = useFilteredBookings(
    statusFilter || undefined,
    branchFilter || undefined,
    1
  );

  const bookings = response?.data?.bookings || [];
  const totalBookings = response?.data?.total || 0;

  // ─── Statistics ────────────────────────────────────────────────────────────
  const stats = {
    total: totalBookings,
    pending: bookings.filter((b) => b.status === 'pending').length,
    confirmed: bookings.filter((b) => b.status === 'confirmed').length,
    completed: bookings.filter((b) => b.status === 'completed').length,
    cancelled: bookings.filter((b) => b.status === 'cancelled').length,
  };

  // ─── Handlers ──────────────────────────────────────────────────────────────

  const handleExport = () => {
    const csv = [
      ['Name', 'Email', 'Phone', 'Date', 'Time', 'Guests', 'Table Type', 'Status', 'Created'],
      ...bookings.map((b) => [
        b.name,
        b.email,
        b.phone,
        new Date(b.date).toLocaleDateString(),
        b.time,
        b.guests,
        b.tableType,
        b.status,
        new Date(b.createdAt || Date.now()).toLocaleString(),
      ]),
    ]
      .map((row) => row.map((cell) => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bookings-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Table Reservations</h1>
          <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Manage customer bookings and reservations
          </p>
        </div>
        <Button onClick={handleExport} className="flex items-center gap-2">
          <Download className="w-4 h-4" />
          Export CSV
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Bookings</p>
              <p className="text-2xl font-bold text-white mt-2">{stats.total}</p>
            </div>
            <Calendar className="w-8 h-8 text-blue-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Pending</p>
              <p className="text-2xl font-bold text-white mt-2">{stats.pending}</p>
            </div>
            <Clock className="w-8 h-8 text-yellow-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Confirmed</p>
              <p className="text-2xl font-bold text-white mt-2">{stats.confirmed}</p>
            </div>
            <CheckCircle2 className="w-8 h-8 text-green-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Completed</p>
              <p className="text-2xl font-bold text-white mt-2">{stats.completed}</p>
            </div>
            <CheckCircle2 className="w-8 h-8 text-blue-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Cancelled</p>
              <p className="text-2xl font-bold text-white mt-2">{stats.cancelled}</p>
            </div>
            <AlertCircle className="w-8 h-8 text-red-400" />
          </div>
        </GlassCard>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert
          type="error"
          message={
            (error as any)?.response?.data?.message ||
            (error as Error).message ||
            'Failed to load bookings'
          }
        />
      )}

      {/* Filters */}
      <GlassCard className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filters
          </h3>
          {(statusFilter || branchFilter) && (
            <button
              onClick={() => {
                setStatusFilter('');
                setBranchFilter('');
              }}
              className="text-sm text-gray-400 hover:text-white flex items-center gap-1"
            >
              <X className="w-4 h-4" />
              Clear Filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FilterSelect
            label="Status"
            value={statusFilter}
            onChange={(val) => setStatusFilter(val as BookingStatus | '')}
            options={[
              { label: 'All Statuses', value: '' },
              { label: 'Pending', value: 'pending' },
              { label: 'Confirmed', value: 'confirmed' },
              { label: 'Completed', value: 'completed' },
              { label: 'Cancelled', value: 'cancelled' },
            ]}
          />

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">From Date</label>
            <input
              type="date"
              value={dateRangeFilter.from}
              onChange={(e) =>
                setDateRangeFilter((prev) => ({ ...prev, from: e.target.value }))
              }
              className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600 rounded text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">To Date</label>
            <input
              type="date"
              value={dateRangeFilter.to}
              onChange={(e) =>
                setDateRangeFilter((prev) => ({ ...prev, to: e.target.value }))
              }
              className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600 rounded text-white"
            />
          </div>
        </div>
      </GlassCard>

      {/* View Mode Toggle */}
      <div className="flex gap-2">
        <Button
          variant={viewMode === 'grid' ? 'primary' : 'outline'}
          onClick={() => setViewMode('grid')}
          size="sm"
        >
          Grid View
        </Button>
        <Button
          variant={viewMode === 'calendar' ? 'primary' : 'outline'}
          onClick={() => setViewMode('calendar')}
          size="sm"
        >
          Calendar View
        </Button>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
        </div>
      )}

      {/* Bookings Grid */}
      {!isLoading && viewMode === 'grid' && (
        <AdminBookingsGrid status={statusFilter || undefined} branchId={branchFilter || undefined} />
      )}

      {/* Empty State */}
      {!isLoading && bookings.length === 0 && (
        <GlassCard className="p-12 text-center">
          <Calendar className="w-12 h-12 text-gray-500 mx-auto mb-4" />
          <p className="text-gray-400">No bookings found</p>
        </GlassCard>
      )}
    </div>
  );
};

export default BookingsViewEnhanced;
