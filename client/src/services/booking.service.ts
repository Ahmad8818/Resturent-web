import axios from 'axios';
import {
  IBranch,
  IPublicBranch,
  ITableBooking,
  GetAvailabilityRequest,
  GetAvailabilityResponse,
  GetTimeSlotsRequest,
  GetTimeSlotsResponse,
  CreateBookingRequest,
  EditBookingRequest,
  UpdateBookingStatusRequest,
  BookingsResponse,
} from '@/types/booking';

const baseURL = import.meta.env.VITE_BASE_URL 
// || 'http://localhost:3000';

const api = axios.create({
  baseURL,
  withCredentials: true,
});

// Add auth token if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Branch API ─────────────────────────────────────────────────────────────
export const branchService = {
  /**
   * Get all active branches from the public branch endpoint.
   * This keeps branch selection available to customers without auth.
   */
  getAllBranches: async (): Promise<IPublicBranch[]> => {
    const { data } = await api.get<{ success: boolean; data: IPublicBranch[] }>('/api/public/branches');
    return data.data;
  },

  /**
   * Get branch by ID from the public branch endpoint.
   */
  getBranchById: async (branchId: string): Promise<IBranch> => {
    const { data } = await api.get<{ success: boolean; data: IBranch }>(`/api/public/branches/${branchId}`);
    return data.data;
  },
};

// ─── Booking Availability ───────────────────────────────────────────────────
export const availabilityService = {
  /**
   * Check table availability for specific date, time, and guests
   * @param params - Branch ID, date, time, number of guests, duration
   * @returns Available tables and time slots
   */
  checkAvailability: async (params: GetAvailabilityRequest): Promise<GetAvailabilityResponse> => {
    const queryParams = new URLSearchParams({
      date: params.date,
      branchId: params.branchId,
      guests: String(params.guests),
      ...(params.time && { time: params.time }),
      ...(params.duration && { duration: String(params.duration) }),
    });

    const { data } = await api.get<{ success: boolean; data: GetAvailabilityResponse }>(
      `/api/public/bookings/available?${queryParams.toString()}`
    );
    return data.data;
  },

  /**
   * Get available time slots for a date
   * @param params - Branch ID, date, number of guests, duration
   * @returns Array of available time slots (HH:mm format)
   */
  getTimeSlots: async (params: GetTimeSlotsRequest): Promise<GetTimeSlotsResponse> => {
    const queryParams = new URLSearchParams({
      date: params.date,
      branchId: params.branchId,
      guests: String(params.guests),
      ...(params.duration && { duration: String(params.duration) }),
    });

    const { data } = await api.get<{ success: boolean; data: GetTimeSlotsResponse }>(
      `/api/public/bookings/time-slots?${queryParams.toString()}`
    );
    return data.data;
  },
};

// ─── Booking CRUD ───────────────────────────────────────────────────────────
export const bookingService = {
  /**
   * Create a new booking
   */
  /**
   * Create a new booking (PUBLIC — no auth required, guest or user)
   */
  createBooking: async (payload: CreateBookingRequest): Promise<ITableBooking> => {
    const { data } = await api.post<{ success: boolean; data: ITableBooking }>('/api/public/bookings', payload);
    return data.data;
  },

  /**
   * Get booking by ID (requires auth)
   */
  getBookingById: async (bookingId: string): Promise<ITableBooking> => {
    const { data } = await api.get<{ success: boolean; data: ITableBooking }>(`/api/bookings/${bookingId}`);
    return data.data;
  },

  /**
   * Get user's bookings (requires auth)
   */
  getMyBookings: async (page?: number, limit?: number): Promise<BookingsResponse> => {
    const params = new URLSearchParams();
    if (page) params.append('page', String(page));
    if (limit) params.append('limit', String(limit));

    const { data } = await api.get<{ success: boolean; data: BookingsResponse }>(
      `/api/bookings/my-bookings?${params.toString()}`
    );
    return data.data;
  },

  /**
   * Edit booking - reschedule or change details
   */
  editBooking: async (bookingId: string, payload: EditBookingRequest): Promise<ITableBooking> => {
    const { data } = await api.patch<{ success: boolean; data: ITableBooking }>(
      `/api/bookings/${bookingId}`,
      payload
    );
    return data.data;
  },

  /**
   * Cancel booking (delete)
   */
  cancelBooking: async (bookingId: string): Promise<void> => {
    await api.delete(`/api/bookings/${bookingId}`);
  },

  /**
   * Get all bookings (admin only)
   */
  getAllBookings: async (page?: number, limit?: number, status?: string, branchId?: string): Promise<BookingsResponse> => {
    const params = new URLSearchParams();
    if (page) params.append('page', String(page));
    if (limit) params.append('limit', String(limit));
    if (status) params.append('status', status);
    if (branchId) params.append('branchId', branchId);

    const { data } = await api.get<{ success: boolean; data: BookingsResponse }>(
      `/api/bookings?${params.toString()}`
    );
    return data.data;
  },

  /**
   * Update booking status (admin only)
   */
  updateBookingStatus: async (bookingId: string, payload: UpdateBookingStatusRequest): Promise<ITableBooking> => {
    const { data } = await api.patch<{ success: boolean; data: ITableBooking }>(
      `/api/bookings/${bookingId}/status`,
      payload
    );
    return data.data;
  },

  /**
   * Delete booking (admin only)
   */
  deleteBooking: async (bookingId: string): Promise<void> => {
    await api.delete(`/api/bookings/${bookingId}`);
  },
};

export default {
  branch: branchService,
  availability: availabilityService,
  booking: bookingService,
};
