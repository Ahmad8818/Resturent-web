import api from '../config/api';
import { ApiResponse, ITableBooking, BookingStatus, TableType } from '../types';

const BOOKING_API = '/bookings';

export const bookingService = {
  // Get all bookings with optional filters/pagination
  getAllBookings: async (params?: Record<string, string | number>): Promise<ApiResponse<{ bookings: ITableBooking[]; total: number }>> => {
    const response = await api.get<ApiResponse<{ bookings: ITableBooking[]; total: number }>>(BOOKING_API, { params });
    return response.data;
  },

  // Update booking status
  updateBookingStatus: async ({ id, status }: { id: string; status: BookingStatus }): Promise<ApiResponse<ITableBooking>> => {
    const response = await api.patch<ApiResponse<ITableBooking>>(`${BOOKING_API}/${id}/status`, { status });
    return response.data;
  },

  // Delete booking
  deleteBooking: async (id: string): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`${BOOKING_API}/${id}`);
    return response.data;
  },
  
  // Create booking
  createBooking: async (bookingData: Omit<ITableBooking, '_id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<ITableBooking>> => {
    const response = await api.post<ApiResponse<ITableBooking>>(BOOKING_API, bookingData);
    return response.data;
  },

  // Get single booking by ID
  getBookingById: async (id: string): Promise<ApiResponse<ITableBooking>> => {
    const response = await api.get<ApiResponse<ITableBooking>>(`${BOOKING_API}/${id}`);
    return response.data;
  },

  // Edit booking details
  editBooking: async ({ id, ...updates }: { id: string } & Partial<ITableBooking>): Promise<ApiResponse<ITableBooking>> => {
    const response = await api.put<ApiResponse<ITableBooking>>(`${BOOKING_API}/${id}`, updates);
    return response.data;
  },
};
