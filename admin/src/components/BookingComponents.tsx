import React, { useState } from 'react';
import { Calendar, Filter, Download, Eye, Edit2, Trash2, Clock, Users, FileText, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { ITableBooking, BookingStatus } from '../types/booking';
import { useFilteredBookings, useUpdateBookingStatus, useDeleteBooking } from '../hooks/booking';
import { Modal } from './Modal';
import { Button } from './ui/Button';
import toast from 'react-hot-toast';

type StatusColor = 'pending' | 'confirmed' | 'completed' | 'cancelled';

const statusColors: Record<StatusColor, { bg: string; text: string; icon: React.ReactNode }> = {
  pending: {
    bg: 'bg-yellow-50',
    text: 'text-yellow-800',
    icon: <Clock className="w-4 h-4" />,
  },
  confirmed: {
    bg: 'bg-green-50',
    text: 'text-green-800',
    icon: <CheckCircle className="w-4 h-4" />,
  },
  completed: {
    bg: 'bg-blue-50',
    text: 'text-blue-800',
    icon: <CheckCircle className="w-4 h-4" />,
  },
  cancelled: {
    bg: 'bg-red-50',
    text: 'text-red-800',
    icon: <AlertCircle className="w-4 h-4" />,
  },
};

interface BookingDetailModalProps {
  booking: ITableBooking | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusChange: (newStatus: BookingStatus) => void;
  onDelete: () => void;
  isUpdating: boolean;
}

export const BookingDetailModal: React.FC<BookingDetailModalProps> = ({
  booking,
  isOpen,
  onClose,
  onStatusChange,
  onDelete,
  isUpdating,
}) => {
  if (!booking) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Booking Details">
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {/* Guest Information */}
        <div className="border-b pb-4">
          <h4 className="font-semibold text-gray-900 mb-3">Guest Information</h4>
          <div className="space-y-2 text-sm">
            <p>
              <span className="font-medium text-gray-600">Name:</span> {booking.name}
            </p>
            <p>
              <span className="font-medium text-gray-600">Email:</span> {booking.email}
            </p>
            <p>
              <span className="font-medium text-gray-600">Phone:</span> {booking.phone}
            </p>
            <p>
              <span className="font-medium text-gray-600">Guests:</span> {booking.guests} people
            </p>
          </div>
        </div>

        {/* Booking Details */}
        <div className="border-b pb-4">
          <h4 className="font-semibold text-gray-900 mb-3">Booking Details</h4>
          <div className="space-y-2 text-sm">
            <p>
              <span className="font-medium text-gray-600">Date:</span>{' '}
              {new Date(booking.date).toLocaleDateString()}
            </p>
            <p>
              <span className="font-medium text-gray-600">Time:</span> {booking.time}
            </p>
            <p>
              <span className="font-medium text-gray-600">Duration:</span> {booking.duration} minutes
            </p>
            <p>
              <span className="font-medium text-gray-600">Table Type:</span> {booking.tableType}
            </p>
          </div>
        </div>

        {/* Special Request */}
        {booking.specialRequest && (
          <div className="border-b pb-4">
            <h4 className="font-semibold text-gray-900 mb-3">Special Requests</h4>
            <p className="text-sm text-gray-600 bg-blue-50 p-3 rounded">
              {booking.specialRequest}
            </p>
          </div>
        )}

        {/* Status Update */}
        <div className="space-y-3">
          <h4 className="font-semibold text-gray-900">Update Status</h4>
          <div className="grid grid-cols-2 gap-2">
            {(['pending', 'confirmed', 'completed', 'cancelled'] as BookingStatus[]).map((status) => (
              <button
                key={status}
                onClick={() => onStatusChange(status)}
                disabled={isUpdating || booking.status === status}
                className={`px-3 py-2 rounded text-sm font-medium transition-all capitalize ${
                  booking.status === status
                    ? 'bg-gray-200 text-gray-800'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                } disabled:opacity-50`}
              >
                {isUpdating && booking.status === status ? (
                  <Loader2 className="w-4 h-4 animate-spin inline mr-1" />
                ) : null}
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Actions */}
      <div className="flex gap-2 pt-4 border-t">
        <Button variant="outline" onClick={onClose} className="flex-1">
          Close
        </Button>
        <Button
          variant="danger"
          onClick={onDelete}
          disabled={isUpdating}
          className="flex-1"
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Delete Booking
        </Button>
      </div>
    </Modal>
  );
};

interface BookingCardProps {
  booking: ITableBooking;
  onViewDetails: (booking: ITableBooking) => void;
}

export const BookingCard: React.FC<BookingCardProps> = ({ booking, onViewDetails }) => {
  const status = booking.status as StatusColor;
  const { bg, text, icon } = statusColors[status];

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h4 className="font-semibold text-gray-900">{booking.name}</h4>
          <p className="text-sm text-gray-600">{booking.email}</p>
        </div>
        <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
          {icon}
          <span className="capitalize">{booking.status}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3 text-sm">
        <div>
          <span className="text-gray-600">Date</span>
          <p className="font-medium text-gray-900">{new Date(booking.date).toLocaleDateString()}</p>
        </div>
        <div>
          <span className="text-gray-600">Time</span>
          <p className="font-medium text-gray-900">{booking.time}</p>
        </div>
        <div>
          <span className="text-gray-600">Guests</span>
          <p className="font-medium text-gray-900 flex items-center gap-1">
            <Users className="w-3 h-3" />
            {booking.guests}
          </p>
        </div>
        <div>
          <span className="text-gray-600">Duration</span>
          <p className="font-medium text-gray-900 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {booking.duration}m
          </p>
        </div>
      </div>

      {booking.specialRequest && (
        <div className="mb-3 p-2 bg-blue-50 rounded text-sm text-blue-900">
          <FileText className="w-3 h-3 inline mr-1" />
          {booking.specialRequest.substring(0, 50)}...
        </div>
      )}

      <button
        onClick={() => onViewDetails(booking)}
        className="w-full px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
      >
        <Eye className="w-4 h-4" />
        View Details
      </button>
    </div>
  );
};

interface AdminBookingsGridProps {
  status?: BookingStatus;
  branchId?: string;
}

export const AdminBookingsGrid: React.FC<AdminBookingsGridProps> = ({ status, branchId }) => {
  const [selectedPage, setSelectedPage] = useState(1);
  const [selectedBooking, setSelectedBooking] = useState<ITableBooking | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const { data: response, isLoading, error } = useFilteredBookings(status, branchId, selectedPage);
  const updateStatusMutation = useUpdateBookingStatus();
  const deleteMutation = useDeleteBooking();

  const bookings = response?.data?.bookings || [];
  const totalPages = Math.ceil((response?.data?.total || 0) / 10);

  const handleStatusChange = (newStatus: BookingStatus) => {
    if (!selectedBooking || !selectedBooking._id) return;
    updateStatusMutation.mutate(
      { id: selectedBooking._id, status: newStatus },
      {
        onSuccess: () => {
          setSelectedBooking(null);
          setIsDetailModalOpen(false);
        },
      }
    );
  };

  const handleDelete = () => {
    if (!selectedBooking || !selectedBooking._id) return;
    if (confirm('Are you sure you want to delete this booking?')) {
      deleteMutation.mutate(selectedBooking._id, {
        onSuccess: () => {
          setSelectedBooking(null);
          setIsDetailModalOpen(false);
        },
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-red-900">Error loading bookings</p>
          <p className="text-sm text-red-800">{ (error as any).message || 'Please try again later'}</p>
        </div>
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="text-center py-12">
        <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-600">No bookings found</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {bookings.map((booking: ITableBooking) => (
          <BookingCard
            key={booking._id}
            booking={booking}
            onViewDetails={(b) => {
              setSelectedBooking(b);
              setIsDetailModalOpen(true);
            }}
          />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 pt-6">
          <Button
            variant="outline"
            disabled={selectedPage === 1}
            onClick={() => setSelectedPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setSelectedPage(page)}
                className={`px-3 py-2 rounded ${
                  page === selectedPage
                    ? 'bg-orange-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {page}
              </button>
            ))}
          </div>
          <Button
            variant="outline"
            disabled={selectedPage === totalPages}
            onClick={() => setSelectedPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </Button>
        </div>
      )}

      {/* Detail Modal */}
      <BookingDetailModal
        booking={selectedBooking}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        onStatusChange={handleStatusChange}
        onDelete={handleDelete}
        isUpdating={updateStatusMutation.isPending || deleteMutation.isPending}
      />
    </div>
  );
};
