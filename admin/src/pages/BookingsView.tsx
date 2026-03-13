import React, { useState, useEffect, useContext } from 'react';
import { Calendar, Users, Clock, Trash2, CheckCircle, AlertCircle, Settings } from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { Modal } from '../components/Modal';
import { Table, TableColumn } from '../components/Table';
import { SearchFilter, FilterSelect } from '../components/Filters';
import { Alert } from '../components/Alert';
import { Pagination } from '../components/Pagination';
import { bookingService, ITableBooking, BookingStatus } from '../services/bookingService';
import { CanAccess } from '../components/CanAccess';
import { AppContext } from '../store/AppContext';

export const BookingsView = () => {
  const { setCurrentView } = useContext(AppContext);
  const [bookings, setBookings] = useState<ITableBooking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<ITableBooking[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [tableTypeFilter, setTableTypeFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [alert, setAlert] = useState<{ type: 'error' | 'success'; message: string } | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<ITableBooking | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const itemsPerPage = 10;

  // Fetch bookings
  useEffect(() => {
    fetchBookings();
  }, []);

  // Filter bookings
  useEffect(() => {
    let filtered = bookings.filter((booking) =>
      booking.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.phone?.includes(searchQuery),
    );

    if (statusFilter) {
      filtered = filtered.filter((b) => b.status === statusFilter);
    }

    if (tableTypeFilter) {
      filtered = filtered.filter((b) => b.tableType === tableTypeFilter);
    }

    setFilteredBookings(filtered);
    setCurrentPage(1);
  }, [searchQuery, statusFilter, tableTypeFilter, bookings]);

  const fetchBookings = async () => {
    setIsLoading(true);
    try {
      const data = await bookingService.getAllBookings();
      setBookings(data);
      setAlert(null);
    } catch (error) {
      setAlert({ type: 'error', message: 'Failed to load bookings' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (bookingId: string, newStatus: BookingStatus) => {
    setIsLoading(true);
    try {
      await bookingService.updateBookingStatus(bookingId, newStatus);
      setAlert({ type: 'success', message: `Booking status updated to ${newStatus}` });
      await fetchBookings();
      setIsDetailModalOpen(false);
    } catch (error: any) {
      setAlert({ type: 'error', message: error.response?.data?.message || 'Failed to update booking' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (bookingId: string) => {
    if (!confirm('Are you sure you want to delete this booking?')) return;

    setIsLoading(true);
    try {
      await bookingService.deleteBooking(bookingId);
      setAlert({ type: 'success', message: 'Booking deleted successfully' });
      await fetchBookings();
    } catch (error: any) {
      setAlert({ type: 'error', message: error.response?.data?.message || 'Failed to delete booking' });
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: BookingStatus) => {
    const colors = {
      pending: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
      confirmed: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      completed: 'bg-green-500/10 text-green-400 border-green-500/20',
      cancelled: 'bg-red-500/10 text-red-400 border-red-500/20',
    };
    return colors[status] || colors.pending;
  };

  const getTableTypeLabel = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  const paginatedBookings = filteredBookings.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const totalPages = Math.ceil(filteredBookings.length / itemsPerPage);

  const tableColumns: TableColumn<ITableBooking>[] = [
    {
      key: 'name',
      label: 'Customer Name',
      sortable: true,
    },
    {
      key: 'email',
      label: 'Email',
      render: (value) => <span className="text-xs text-gray-400">{value}</span>,
      width: '180px',
    },
    {
      key: 'date',
      label: 'Date',
      render: (value) => new Date(value).toLocaleDateString(),
    },
    {
      key: 'time',
      label: 'Time',
    },
    {
      key: 'guests',
      label: 'Guests',
      render: (value) => <span className="font-semibold text-indigo-400">{value} persons</span>,
    },
    {
      key: 'tableType',
      label: 'Table Type',
      render: (value) => (
        <span className="px-2 py-1 rounded text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
          {getTableTypeLabel(value)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (value) => (
        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(value)}`}>
          {value.charAt(0).toUpperCase() + value.slice(1)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Table Reservations</h1>
          <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            Manage customer table bookings and reservations
          </p>
        </div>

        <button
          onClick={() => setCurrentView('booking-management')}
          className="flex items-center px-4 py-2.5 bg-[#161B28] text-gray-300 border border-white/5 rounded-xl hover:bg-[#1C2230] hover:text-white transition-all shadow-lg font-medium"
        >
          <Settings className="w-4 h-4 mr-2" />
          Manage Tables
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Bookings</p>
              <p className="text-2xl font-bold text-white mt-2">{bookings.length}</p>
            </div>
            <Calendar className="w-8 h-8 text-indigo-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Pending</p>
              <p className="text-2xl font-bold text-yellow-400 mt-2">
                {bookings.filter((b) => b.status === 'pending').length}
              </p>
            </div>
            <AlertCircle className="w-8 h-8 text-yellow-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Confirmed</p>
              <p className="text-2xl font-bold text-blue-400 mt-2">
                {bookings.filter((b) => b.status === 'confirmed').length}
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-blue-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Guests Today</p>
              <p className="text-2xl font-bold text-green-400 mt-2">
                {bookings
                  .filter((b) => new Date(b.date).toDateString() === new Date().toDateString())
                  .reduce((sum, b) => sum + b.guests, 0)}
              </p>
            </div>
            <Users className="w-8 h-8 text-green-400" />
          </div>
        </GlassCard>
      </div>

      {/* Alert */}
      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <SearchFilter
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by name, email, or phone..."
          onClear={() => setSearchQuery('')}
        />
        <FilterSelect
          label="Status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { label: 'Pending', value: 'pending' },
            { label: 'Confirmed', value: 'confirmed' },
            { label: 'Completed', value: 'completed' },
            { label: 'Cancelled', value: 'cancelled' },
          ]}
        />
        <FilterSelect
          label="Table Type"
          value={tableTypeFilter}
          onChange={setTableTypeFilter}
          options={[
            { label: 'Couple', value: 'couple' },
            { label: 'Friends', value: 'friends' },
            { label: 'Family', value: 'family' },
            { label: 'Business', value: 'business' },
          ]}
        />
      </div>

      {/* Table */}
      <GlassCard className="overflow-hidden">
        <Table<ITableBooking>
          columns={tableColumns}
          data={paginatedBookings}
          onRowClick={(booking) => {
            setSelectedBooking(booking);
            setIsDetailModalOpen(true);
          }}
          renderRowActions={(booking) => (
            <div className="flex gap-2">
              <CanAccess requiredRole="admin">
                <button
                  onClick={() => booking._id && handleDelete(booking._id)}
                  className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                  title="Delete booking"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </CanAccess>
            </div>
          )}
          isLoading={isLoading}
        />
        {filteredBookings.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            itemsPerPage={itemsPerPage}
            totalItems={filteredBookings.length}
          />
        )}
      </GlassCard>

      {/* Booking Details Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title="Booking Details"
        size="lg"
      >
        {selectedBooking && (
          <div className="space-y-6">
            {/* Customer Info */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-white uppercase">Customer Information</h3>
              <div className="grid grid-cols-2 gap-4 p-4 bg-white/5 rounded-lg border border-white/10">
                <div>
                  <p className="text-xs text-gray-400">Name</p>
                  <p className="text-white font-semibold mt-1">{selectedBooking.name}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Email</p>
                  <p className="text-white font-semibold mt-1 break-all text-sm">{selectedBooking.email}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Phone</p>
                  <p className="text-white font-semibold mt-1">{selectedBooking.phone}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Number of Guests</p>
                  <p className="text-white font-semibold mt-1">{selectedBooking.guests} persons</p>
                </div>
              </div>
            </div>

            {/* Reservation Details */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-white uppercase">Reservation Details</h3>
              <div className="grid grid-cols-2 gap-4 p-4 bg-white/5 rounded-lg border border-white/10">
                <div>
                  <p className="text-xs text-gray-400">Date</p>
                  <p className="text-white font-semibold mt-1">
                    {new Date(selectedBooking.date).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Time</p>
                  <p className="text-white font-semibold mt-1 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-indigo-400" />
                    {selectedBooking.time}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Table Type</p>
                  <p className="text-white font-semibold mt-1 capitalize">{selectedBooking.tableType}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Current Status</p>
                  <p className={`text-white font-semibold mt-1 capitalize px-2 py-1 rounded text-sm inline-block border ${getStatusColor(selectedBooking.status)}`}>
                    {selectedBooking.status}
                  </p>
                </div>
              </div>
            </div>

            {/* Special Request */}
            {selectedBooking.specialRequest && (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-white uppercase">Special Request</h3>
                <p className="p-4 bg-white/5 rounded-lg border border-white/10 text-gray-300 text-sm">
                  {selectedBooking.specialRequest}
                </p>
              </div>
            )}

            {/* Status Management */}
            <CanAccess requiredRole="admin">
              <div className="space-y-4 pt-4 border-t border-white/10">
                <h3 className="text-sm font-semibold text-white uppercase">Update Status</h3>
                <div className="grid grid-cols-2 gap-2">
                  {(['pending', 'confirmed', 'completed', 'cancelled'] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() => handleStatusChange(selectedBooking._id!, status)}
                      disabled={selectedBooking.status === status || isLoading}
                      className={`py-2 px-3 rounded-lg font-medium text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed ${selectedBooking.status === status
                          ? 'bg-indigo-500/30 text-indigo-300 border border-indigo-500/50'
                          : 'bg-white/5 text-gray-300 hover:bg-white/10 border border-white/10'
                        }`}
                    >
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </CanAccess>

            {/* Timestamps */}
            <div className="pt-4 border-t border-white/10 text-xs text-gray-500 space-y-1">
              <p>Created: {new Date(selectedBooking.createdAt!).toLocaleString()}</p>
              <p>Last Updated: {new Date(selectedBooking.updatedAt!).toLocaleString()}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
