import { apiErrorMessage } from '@/utils/apiErrorMessage';
import { storefrontSlug } from '@/config/storefront';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  branchService,
  availabilityService,
  bookingService,
} from '@/services/booking.service';
import {
  IBranch,
  IPublicBranch,
  ITableBooking,
  GetAvailabilityRequest,
  GetTimeSlotsRequest,
  CreateBookingRequest,
  EditBookingRequest,
} from '@/types/booking';

// ─── Query Keys ─────────────────────────────────────────────────────────────
const bookingKeys = {
  all: ['bookings'] as const,
  branches: ['bookings', 'branches'] as const,
  availability: ['bookings', 'availability'] as const,
  timeSlots: ['bookings', 'timeSlots'] as const,
  myBookings: ['bookings', 'myBookings'] as const,
  detail: (id: string) => ['bookings', 'detail', id] as const,
};

// ─── Branches Hooks ─────────────────────────────────────────────────────────

/**
 * Fetch all active branches
 */
export const useBranches = () => {
  return useQuery<IPublicBranch[], Error>({
    queryKey: [...bookingKeys.branches, storefrontSlug()],
    queryFn: () => branchService.getAllBranches(),
  });
};

/**
 * Fetch single branch by ID
 */
export const useBranchById = (branchId: string | null) => {
  return useQuery<IBranch, Error>({
    queryKey: ['branch', storefrontSlug(), branchId],
    queryFn: () => branchService.getBranchById(branchId!),
    enabled: !!branchId,
  });
};

// ─── Availability Hooks ─────────────────────────────────────────────────────

/**
 * Check availability for a specific date and time
 */
export const useCheckAvailability = (params: GetAvailabilityRequest | null) => {
  return useQuery({
    queryKey: [...bookingKeys.availability, params],
    queryFn: () => availabilityService.checkAvailability(params!),
    enabled: !!params,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

/**
 * Get available time slots for a date
 */
export const useTimeSlots = (params: GetTimeSlotsRequest | null) => {
  return useQuery({
    queryKey: [...bookingKeys.timeSlots, params],
    queryFn: () => availabilityService.getTimeSlots(params!),
    enabled: !!params,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

// ─── Booking Mutations ──────────────────────────────────────────────────────

/**
 * Create a new booking
 */
export const useCreateBooking = () => {
  const queryClient = useQueryClient();

  return useMutation<ITableBooking, Error, CreateBookingRequest>({
    mutationFn: (payload) => bookingService.createBooking(payload),
    onSuccess: () => {
      toast.success('Booking created successfully!');
      // Invalidate my bookings to refresh the list
      queryClient.invalidateQueries({ queryKey: bookingKeys.myBookings });
      // Invalidate availability to update it
      queryClient.invalidateQueries({ queryKey: bookingKeys.availability });
    },
    onError: (error) => {
      const message = apiErrorMessage(error, 'Failed to create booking');
      toast.error(message);
    },
  });
};

/**
 * Edit/reschedule a booking
 */
export const useEditBooking = () => {
  const queryClient = useQueryClient();

  return useMutation<ITableBooking, Error, { bookingId: string; payload: EditBookingRequest }>({
    mutationFn: ({ bookingId, payload }) => bookingService.editBooking(bookingId, payload),
    onSuccess: (data) => {
      toast.success('Booking updated successfully!');
      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: bookingKeys.myBookings });
      queryClient.invalidateQueries({ queryKey: bookingKeys.detail(data._id) });
      queryClient.invalidateQueries({ queryKey: bookingKeys.availability });
    },
    onError: (error) => {
      const message = apiErrorMessage(error, 'Failed to update booking');
      toast.error(message);
    },
  });
};

/**
 * Cancel a booking
 */
export const useCancelBooking = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (bookingId) => bookingService.cancelBooking(bookingId),
    onSuccess: () => {
      toast.success('Booking cancelled successfully!');
      queryClient.invalidateQueries({ queryKey: bookingKeys.myBookings });
      queryClient.invalidateQueries({ queryKey: bookingKeys.availability });
    },
    onError: (error) => {
      const message = apiErrorMessage(error, 'Failed to cancel booking');
      toast.error(message);
    },
  });
};

// ─── Booking Queries ───────────────────────────────────────────────────────

/**
 * Get user's bookings
 */
export const useMyBookings = (page: number = 1, enabled: boolean = true) => {
  return useQuery({
    queryKey: [...bookingKeys.myBookings, page],
    queryFn: () => bookingService.getMyBookings(page, 10),
    enabled,
  });
};

/**
 * Get booking by ID
 */
export const useBookingById = (bookingId: string | null) => {
  return useQuery<ITableBooking, Error>({
    queryKey: bookingKeys.detail(bookingId || ''),
    queryFn: () => bookingService.getBookingById(bookingId!),
    enabled: !!bookingId,
  });
};
