
// Type definitions for the admin dashboard

export type ViewState = 'dashboard' | 'orders' | 'products' | 'categories' | 'bookings' | 'booking-management' | 'chefs' | 'customers' | 'reviews' | 'analytics' | 'settings';

export interface Order {
  id: string;
  customer: string;
  items: number;
  total: number;
  status: 'Pending' | 'Preparing' | 'Ready' | 'Delivered';
  date: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  rating: number;
  status: 'Available' | 'Out of Stock';
  image: string;
}

export interface Chef {
  id: string;
  name: string;
  position: string;
  specialty: string;
  experience: string;
  image: string;
}

export interface AppContextType {
  currentView: ViewState;
  setCurrentView: (view: ViewState) => void;
  isSidebarOpen: boolean;
  setSidebarOpen: (isOpen: boolean) => void;
  theme: 'dark';
}

export interface RevenueDataPoint {
  name: string;
  revenue: number;
  orders: number;
}

// ==================== Auth Types ====================

export interface IAddress {
  street?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}

export interface UserData {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  avatar?: string;
  phone?: string;
  address?: IAddress;
  status: 'Active' | 'Inactive' | 'Suspended';
  verify_email: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupCredentials {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface AuthResponse {
  status: 'success' | 'error';
  message: string;
  accessToken?: string;
  refreshToken?: string;
  data?: UserData;
}

