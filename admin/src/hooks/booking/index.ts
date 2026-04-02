import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bookingService } from '../../services/bookingService';
import { ITableBooking, BookingStatus, ApiResponse } from '../../types';
import { useAuth } from '../useAuth';
import toast from 'react-hot-toast';

export const BOOKING_QUERY_KEY = ['bookings'];

export const useBookingsQuery = (params?: Record<string, string | number>) => {
  return useQuery<ApiResponse<{ bookings: ITableBooking[]; total: number }>>({
    queryKey: [...BOOKING_QUERY_KEY, params],
    queryFn: () => bookingService.getAllBookings(params),
  });
};

export const useUpdateBookingStatus = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: BookingStatus }) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await bookingService.updateBookingStatus({ id, status });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BOOKING_QUERY_KEY });
      toast.success('Booking status updated successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to update booking status';
      toast.error(message);
    },
  });
};

export const useDeleteBooking = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (id: string) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      return bookingService.deleteBooking(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BOOKING_QUERY_KEY });
      toast.success('Booking deleted successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to delete booking';
      toast.error(message);
    },
  });
};
