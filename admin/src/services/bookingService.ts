import api from '../config/api';

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type TableType = 'couple' | 'friends' | 'family' | 'business';

export interface ITableBooking {
  _id?: string;
  user?: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  tableType: TableType;
  specialRequest?: string;
  status: BookingStatus;
  createdAt?: string;
  updatedAt?: string;
}

const BOOKING_API = '/bookings';

export const bookingService = {
  // Get all bookings (admin only)
  getAllBookings: async () => {
    const response = await api.get<any>(BOOKING_API);
    return response.data.data.bookings || [];
  },

  // Get user's bookings
  getMyBookings: async () => {
    const response = await api.get<any>(`${BOOKING_API}/my-bookings`);
    return response.data.data.bookings || [];
  },

  // Create booking
  createBooking: async (bookingData: Omit<ITableBooking, '_id' | 'createdAt' | 'updatedAt'>) => {
    const response = await api.post<any>(BOOKING_API, bookingData);
    return response.data.data;
  },

  // Update booking status (admin only)
  updateBookingStatus: async (id: string, status: BookingStatus) => {
    const response = await api.patch<any>(`${BOOKING_API}/${id}/status`, { status });
    return response.data.data;
  },

  // Delete booking (admin only)
  deleteBooking: async (id: string) => {
    await api.delete(`${BOOKING_API}/${id}`);
  },
};
