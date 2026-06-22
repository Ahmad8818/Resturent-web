import React, { useEffect, useState } from 'react';
import { Calendar, Users, Clock, Trash2, CheckCircle, AlertCircle, Settings } from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { Modal } from '../components/Modal';
import { Table, TableColumn } from '../components/Table';
import { SearchFilter, FilterSelect } from '../components/Filters';
import { Alert } from '../components/Alert';
import { Pagination } from '../components/Pagination';
import { CanAccess } from '../components/CanAccess';
import { useBookingsQuery, useUpdateBookingStatus, useDeleteBooking } from '../hooks/booking';
import { ITableBooking, BookingStatus } from '../types';


export const BookingsView = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [tableTypeFilter, setTableTypeFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedBooking, setSelectedBooking] = useState<ITableBooking | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const { data: response, isLoading, error } = useBookingsQuery({
    search: searchQuery,
    status: statusFilter,
    tableType: tableTypeFilter,
    page: currentPage
  });

  const updateStatusMutation = useUpdateBookingStatus();
  const deleteMutation = useDeleteBooking();

  const bookings = response?.data?.bookings || [];
  const totalItems = response?.data?.total || 0;
  const itemsPerPage = 10;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  useEffect(() => {
  setCurrentPage(1);
}, [searchQuery, statusFilter, tableTypeFilter]);

  const handleStatusChange = (bookingId: string, newStatus: BookingStatus) => {
    updateStatusMutation.mutate({ id: bookingId, status: newStatus }, {
      onSuccess: () => {
        if (selectedBooking?._id === bookingId) {
          setSelectedBooking({ ...selectedBooking, status: newStatus });
        }
      }
    });
  };

  const handleDelete = async (bookingId: string) => {
    try {
      await deleteMutation.mutateAsync(bookingId);
    } catch (err) {
      // Error handled by mutation toast
    }
    // if (window.confirm('Are you sure you want to delete this booking?')) {
    //   deleteMutation.mutate(bookingId);
    // }
  };

  const getStatusColor = (status: BookingStatus) => {
    const colors = {
      pending: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
      confirmed: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      seated:"bg-green-500/10 text-green-400 border-green-500/20",
      completed: 'bg-green-500/10 text-green-400 border-green-500/20',
      cancelled: 'bg-red-500/10 text-red-400 border-red-500/20',
      no_show:'bg-orange-500/10 text-orange-400 border-orange-500/20'
    };
    return colors[status] || colors.pending;
  };

  const tableColumns: TableColumn<ITableBooking>[] = [
    { key: 'name', label: 'Customer Name', sortable: true },
    {
      key: 'phone',
      label: 'Phone',
      render: (value) => <span className="text-xs text-gray-400">{value}</span>,
      width: '180px',
    },
    { key: 'date', label: 'Date', render: (value) => new Date(value).toLocaleDateString() },
    { key: 'time', label: 'Time' },
    {
      key: 'guests',
      label: 'Guests',
      render: (value) => <span className="font-semibold text-indigo-400">{value} persons</span>,
    },
    {
      key: 'tableType',
      label: 'Table Type',
      render: (value) => (
        <span className="px-2 py-1 rounded text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 capitalize">
          {value}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (value: BookingStatus) => (
        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(value)}`}>
          {value.charAt(0).toUpperCase() + value.slice(1)}
        </span>
      ),
    },
    //note:test code 
    {
  key: 'tableType',
  label: 'Table',
  render: (_, row) => (
    <span className="font-semibold text-green-400">
      {row.table?.tableNumber
        ? `Table ${row.table.tableNumber}`
        : 'Auto Assigned'}
    </span>
  ),
},
{
  key: 'guests',
  label: 'Capacity',
  render: (_, row) => (
    <span className="text-blue-400">
      {row.table?.capacity || '-'} Seats
    </span>
  ),
},
{
  key: 'duration',
  label: 'Duration',
  render: (value) => (
    <span>
      {value || 60} min
    </span>
  ),
},

  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Table Reservations</h1>
          <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            Manage customer table bookings and reservations
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Bookings</p>
              <p className="text-2xl font-bold text-white mt-2">{totalItems}</p>
            </div>
            <Calendar className="w-8 h-8 text-indigo-400" />
          </div>
        </GlassCard>
        {/* Other stats cards could be kept but they might need separate queries or extra logic if paginated */}
      </div>

      {error && <Alert type="error" message={(error as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || error.message || 'Failed to load bookings'} />}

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

      <GlassCard className="overflow-hidden">
        <Table<ITableBooking>
          columns={tableColumns}
          data={bookings}
          onRowClick={(booking) => {
            setSelectedBooking(booking);
            setIsDetailModalOpen(true);
          }}
          renderRowActions={(booking) => (
            <div className="flex gap-2">
              <CanAccess requiredRole={['admin', 'manager']}>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    booking._id && handleDelete(booking._id);
                  }}
                  disabled={deleteMutation.isPending}
                  className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50"
                  title="Delete booking"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </CanAccess>
            </div>
          )}
          isLoading={isLoading}
        />
        {totalItems > itemsPerPage && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            itemsPerPage={itemsPerPage}
            totalItems={totalItems}
          />
        )}
      </GlassCard>

      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title="Booking Details"
        size="lg"
      >
        {selectedBooking && (
          <div className="space-y-6">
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
                  <p className="text-white font-semibold mt-1">{selectedBooking.time}</p>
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
                {/* //note:test code */}
                <div>
  <p className="text-xs text-gray-400">
    Assigned Table
  </p>

  <p className="text-white font-semibold mt-1">
    {selectedBooking.table?.tableNumber
      ? `Table ${selectedBooking.table.tableNumber}`
      : 'Not Assigned'}
  </p>
</div>

<div>
  <p className="text-xs text-gray-400">
    Duration
  </p>

  <p className="text-white font-semibold mt-1">
    {selectedBooking.duration || 60} Minutes
  </p>
</div>

<div>
  <p className="text-xs text-gray-400">
    Capacity
  </p>

  <p className="text-white font-semibold mt-1">
    {selectedBooking.table?.capacity || '-'} Seats
  </p>
</div>
              </div>
            </div>

            {selectedBooking.specialRequest && (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-white uppercase">Special Request</h3>
                <p className="p-4 bg-white/5 rounded-lg border border-white/10 text-gray-300 text-sm">
                  {selectedBooking.specialRequest}
                </p>
              </div>
            )}

            <CanAccess requiredRole={['admin', 'manager']}>
              <div className="space-y-4 pt-4 border-t border-white/10">
                <h3 className="text-sm font-semibold text-white uppercase">Update Status</h3>
                {/* <div className="grid grid-cols-2 gap-2">
                  {(['pending', 'confirmed', 'completed', 'cancelled'] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() => handleStatusChange(selectedBooking._id!, status)}
                      disabled={selectedBooking.status === status || updateStatusMutation.isPending}
                      className={`py-2 px-3 rounded-lg font-medium text-sm transition-all disabled:opacity-50 ${selectedBooking.status === status
                          ? 'bg-indigo-500/30 text-indigo-300 border border-indigo-500/50'
                          : 'bg-white/5 text-gray-300 hover:bg-white/10 border border-white/10'
                        }`}
                    >
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </button>
                  ))}
                </div> */}
                {/* //note:test code */}

                <div className="grid grid-cols-2 gap-2">

  {selectedBooking.status === 'pending' && (
    <>
      <button
        onClick={() =>
          handleStatusChange(
            selectedBooking._id!,
            'confirmed'
          )
        }
        className="py-2 px-3 rounded-lg bg-green-600 hover:bg-green-700 text-white"
      >
        Confirm Booking
      </button>

      <button
        onClick={() =>
          handleStatusChange(
            selectedBooking._id!,
            'cancelled'
          )
        }
        className="py-2 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white"
      >
        Cancel Booking
      </button>
    </>
  )}

  {selectedBooking.status === 'confirmed' && (
    <>
      <button
        onClick={() =>
          handleStatusChange(
            selectedBooking._id!,
            'completed'
          )
        }
        className="py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
      >
        Mark Completed
      </button>

      <button
        onClick={() =>
          handleStatusChange(
            selectedBooking._id!,
            'cancelled'
          )
        }
        className="py-2 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white"
      >
        Cancel Booking
      </button>
    </>
  )}

  {(selectedBooking.status === 'completed' ||
    selectedBooking.status === 'cancelled') && (
    <div className="col-span-2 text-center py-3 text-gray-400">
      Booking Closed
    </div>
  )}

</div>
              </div>
            </CanAccess>
          </div>
        )}
      </Modal>
    </div>
  );
};
