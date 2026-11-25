// ─── Booking Types ──────────────────────────────────────────────────────────
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type TableType = 'couple' | 'friends' | 'family' | 'business';

export interface IPublicBranch {
  _id: string;
  restaurantId?: string;
  name: string;
  description?: string;
  image?: {
    url: string;
    public_id: string;
  };
  isActive: boolean;
  address?: string;
  phone?: string;
  openingHours?: IOperatingHour[];
  location?: {
    latitude?: number;
    longitude?: number;
    address?: string;
    city?: string;
    zipCode?: string;
  };
  contact?: {
    phone?: string;
    email?: string;
  };
  operatingHours?: IOperatingHour[];
}

export interface IBranch {
  _id: string;
  name: string;
  image?: {
    url: string;
    public_id: string;
  };
  isActive: boolean;
  description?: string;
  location?: {
    latitude?: number;
    longitude?: number;
    address?: string;
    city?: string;
    zipCode?: string;
  };
  contact?: {
    phone?: string;
    email?: string;
  };
  totalCapacity?: number;
  maxBookingDuration?: number;
  minBookingDuration?: number;
  bufferTime?: number;
  operatingHours?: IOperatingHour[];
  createdAt?: string;
  updatedAt?: string;
}

export interface IOperatingHour {
  dayOfWeek: number; // 0-6 (Sunday=0)
  openTime: string; // "09:00"
  closeTime: string; // "23:00"
}

// ─── Table Type ─────────────────────────────────────────────────────────────
export interface ITable {
  _id: string;
  tableNumber: number;
  capacity: number;
  type: TableType;
  branchId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Booking Type ───────────────────────────────────────────────────────────
export interface ITableBooking {
  _id: string;
  branchId: string | IBranch;
  user?: string; // User ID or undefined for guest bookings
  table?: string | ITable;
  name: string;
  email: string;
  phone: string;
  date: string; // ISO date string
  time: string; // "HH:mm" format
  guests: number;
  tableType: TableType;
  duration: number; // minutes
  specialRequest?: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

// ─── API Request/Response Types ─────────────────────────────────────────────
export interface GetAvailabilityRequest {
  date: string; // YYYY-MM-DD
  branchId: string;
  guests: number;
  time?: string; // HH:mm
  duration?: number; // minutes
}

export interface GetAvailabilityResponse {
  availableTables: ITable[];
  availableSlots: string[];
  canBook: boolean;
}

export interface GetTimeSlotsRequest {
  date: string; // YYYY-MM-DD
  branchId: string;
  guests: number;
  duration?: number;
}

export interface GetTimeSlotsResponse {
  slots: string[];
  hasAvailableSlots: boolean;
}

export interface CreateBookingRequest {
  name: string;
  email: string;
  phone: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  guests: number;
  branchId: string;
  tableType?: TableType;
  tableId?: string;
  duration?: number;
  specialRequest?: string;
}

export interface EditBookingRequest {
  date?: string;
  time?: string;
  guests?: number;
  duration?: number;
  specialRequest?: string;
}

export interface UpdateBookingStatusRequest {
  status: BookingStatus;
}

// ─── Paginated Response Type ────────────────────────────────────────────────
export interface BookingsResponse {
  bookings: ITableBooking[];
  total: number;
  totalPages: number;
  currentPage: number;
}

// ─── Booking Form State ─────────────────────────────────────────────────────
export interface BookingFormData {
  branch: IPublicBranch | null;
  date: string;
  time: string;
  guests: number;
  name: string;
  email: string;
  phone: string;
  tableType?: TableType;
  specialRequest?: string;
  duration?: number;
}

export interface AvailabilityState {
  tables: ITable[];
  slots: string[];
  isLoading: boolean;
  error: string | null;
}
