import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bookingService } from '../../services/bookingService';
import { ITableBooking, BookingStatus, ApiResponse } from '../../types';
import { useAuth } from '../useAuth';
import { useBranch } from '../../context/BranchContext';
import toast from 'react-hot-toast';

export const BOOKING_QUERY_KEY = ['bookings'];
export const BRANCH_QUERY_KEY = ['branches'];

const resolveBranchScopeId = (selectedBranchId?: string) => {
  if (!selectedBranchId || selectedBranchId === 'all') return undefined;
  return selectedBranchId;
};

export const useBookingsQuery = (params?: Record<string, string | number>) => {
  const { selectedBranchId } = useBranch();
  const branchId = resolveBranchScopeId(selectedBranchId);

  const mergedParams = {
    ...(params || {}),
    ...(branchId ? { branchId } : {}),
  };

  return useQuery<ApiResponse<{ bookings: ITableBooking[]; total: number }>>({
    queryKey: [...BOOKING_QUERY_KEY, mergedParams, branchId || 'all'],
    queryFn: () => bookingService.getAllBookings(mergedParams),
    enabled: true,
  });
};

export const useFilteredBookings = (
  status?: BookingStatus,
  branchId?: string,
  page: number = 1,
) => {
  const { selectedBranchId } = useBranch();
  const scopeBranchId = branchId || resolveBranchScopeId(selectedBranchId);

  const params: Record<string, string | number> = { page };
  if (status) params.status = status;
  if (scopeBranchId) params.branchId = scopeBranchId;

  return useQuery<ApiResponse<{ bookings: ITableBooking[]; total: number }>>({
    queryKey: [...BOOKING_QUERY_KEY, 'filtered', status, scopeBranchId || 'all', page],
    queryFn: () => bookingService.getAllBookings(params),
    enabled: true,
  });
};

export const useBookingById = (bookingId: string | null) => {
  return useQuery<ApiResponse<ITableBooking>>({
    queryKey: [...BOOKING_QUERY_KEY, 'detail', bookingId],
    queryFn: () => bookingService.getBookingById(bookingId!),
    enabled: !!bookingId,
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

export const useEditBooking = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<ITableBooking> }) => {
      const response = await bookingService.editBooking({ id, ...updates });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BOOKING_QUERY_KEY });
      toast.success('Booking updated successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to update booking';
      toast.error(message);
    },
  });
};

export const useUpdateBookingStatus = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: BookingStatus }) => {
      if (!['admin', 'manager'].includes(user?.role || '')) {
        throw new Error('Unauthorized: Admin/Manager access required');
      }

      const response = await bookingService.updateBookingStatus({ id, status });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BOOKING_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      toast.success('Booking status updated successfully');
    },
    onError: (error: Error | any) => {
      const message =
        error?.response?.data?.message ||
        error.message ||
        'Failed to update booking status';
      toast.error(message);
    },
  });
};