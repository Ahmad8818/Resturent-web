// Type definitions for the admin dashboard
import { IBranch } from './branch';
export * from './branch';

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: Record<string, string>;
  stack?: string;
}

export type ViewState = 'dashboard' | 'orders' | 'products' | 'categories' | 'bookings' | 'booking-management' | 'branches' | 'chefs' | 'customers' | 'reviews' | 'analytics' | 'settings' | 'kitchen' | 'waiter' | 'delivery' | 'staff' | 'inventory' | 'recipes' | 'stock-logs' | 'reservations' | 'coupons' | 'loyalty' | 'refunds' | 'reports' | 'shifts' | 'attendance' | 'leaves' | 'payroll';

export type OrderStatus = 'CREATED' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'SERVED' | 'PICKED_UP' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'COMPLETED' | 'CANCELLED';
export type PaymentStatus = 'pending' | 'completed' | 'failed';
export type TableType = 'couple' | 'friends' | 'family' | 'business';
// export type TableStatus = 'available' | 'booked' | 'upcoming';
// export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled'| 'no_show';

export interface OrderItem {
  menuItem: string | IMenuItem;
  name: string;
  image: string;
  quantity: number;
  price: number;
  spiceLevel?: string;
  addons?: string[];
}

export interface Order {
  _id: string;
  orderCode: string;
  user?: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
  };
  branchId: string | IBranch;
  orderType: 'dinein' | 'takeaway' | 'online';
  tableNumber?: string;
  customerName?: string;
  phone?: string;
  items: OrderItem[];
  deliveryAddress: {
    street: string;
    city?: string;
    state?: string;
    zipCode?: string;
  };
  subTotal: number;
  tax: number;
  deliveryFee: number;
  totalAmount: number;
  paymentMethod: 'COD' | 'STRIPE' | 'BANK';
  paymentStatus: PaymentStatus;
  isPaid: boolean;
  paidAt?: string;
  orderStatus: OrderStatus;
  statusHistory?: Array<{ status: OrderStatus; time: string; note?: string }>;
  specialInstructions?: string;
  chefAssignment?: {
    chefId?: string | UserData;
    assignedAt?: string;
    acceptedAt?: string;
    startedPreparingAt?: string;
    readyAt?: string;
  };
  assignedTo?: string | UserData;
  createdBy?: string | UserData;
  priority: 'normal' | 'urgent';
  startedAt?: string;
  readyAt?: string;
  deliveredAt?: string;
  waiterFlow?: {
    createdBy: string | UserData;
    servedBy?: string | UserData;
    servedAt?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface OrderStats {
  totalOrders: number;
  totalRevenue: number;
  revenueAnalytics: RevenueDataPoint[];
}

export interface DashboardStats {
  orderStats: OrderStats;
  userCount: number;
  menuCount: number;
  staffCount?: number;
}

export interface ICategory {
  _id: string;
  name: string;
  image?: {
    url: string;
    public_id: string;
  };
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface IMenuItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: ICategory | string;
  image: {
    url: string;
    public_id: string;
  };
  stock?: number;
  isAvailable?: boolean;
  featured?: boolean;
  isDeal?: boolean;
  dealPrice?: number;
  spicy?: 'low' | 'medium' | 'high' | '';
  isVegetarian?: boolean;
  preparationTime?: number;
  averageRating?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface IChef {
  _id: string;
  name: string;
  role: string;
  specialty?: string;
  experienceYears?: number;
  bio?: string;
  quote?: string;
  image?: {
    url: string;
    public_id: string;
  };
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface IReviewDetail {
  _id: string;
  name: string;
  avatar?: string;
}

export interface IReview {
  _id: string;
  review: string;
  rating: number;
  user: IReviewDetail;
  menuItem: string | IMenuItem;
  createdAt?: string;
  updatedAt?: string;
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

// export interface ITable {
//   _id: string;
//   tableNumber: number;
//   capacity: number;
//   type: TableType;
//   isActive: boolean;
//   status?: TableStatus;
//   bookings?: Array<{ time: string; name: string }>;
//   createdAt?: string;
//   updatedAt?: string;
// }
//note: test code 

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'seated'
  | 'completed'
  | 'cancelled'
  | 'no_show';

export type TableStatus =
  | 'available'
  | 'reserved'
  | 'occupied'
  | 'no_show';

export interface ITable {
  _id: string;
  tableNumber: number;
  capacity: number;
  type: TableType;
  branchId?: string | { _id: string; name: string; city?: string };
  isActive: boolean;
  status?: TableStatus;
  bookings?: Array<{
    bookingId?: string;
    name: string;
    guests: number;
    time: string;
    status?: BookingStatus;
    duration?: number;
    specialRequest?: string;
  }>;
  currentOrder?: {
    orderCode?: string;
    orderStatus?: string;
    customerName?: string;
  } | null;
  createdAt?: string;
  updatedAt?: string;
}

// export interface ITableBooking {
//   _id?: string;
//   user?: string;
//   name: string;
//   email: string;
//   phone: string;
//   date: string;
//   time: string;
//   guests: number;
//   tableType: TableType;
//   duration?: number;
//   specialRequest?: string;
//   status: BookingStatus;
//   createdAt?: string;
//   updatedAt?: string;
// }

// ==================== Auth Types ====================
// note:test code
export interface ITableBooking {
  _id?: string;
  user?: string;

  table?: {
    _id: string;
    tableNumber: number;
    capacity: number;
    type: string;
  };

  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  tableType: TableType;
  duration?: number;
  specialRequest?: string;
  status: BookingStatus;
  createdAt?: string;
  updatedAt?: string;
}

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
  role: 'user' | 'admin' | 'manager' | 'kitchen' | 'chef' | 'delivery' | 'waiter';
  branchId?: string;
  activeOrdersCount?: number;
  maxCapacity?: number;
  onDuty?: boolean;
  isAvailable?: boolean;
  avatar?: {
    url: string;
    public_id: string;
  };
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

export interface AuthResponseData {
  user: UserData;
  accessToken: string;
  refreshToken: string;
}

export type AuthResponse = ApiResponse<AuthResponseData>;

// ==================== Inventory & Recipe Types ====================

export type BatchStatus = 'ACTIVE' | 'DEPLETED' | 'EXPIRED';

export interface IStockBatch {
  _id: string;
  quantity: number;
  remainingQty: number;
  costPrice: number;
  supplier?: string;
  invoiceId?: string;
  expiryDate?: string;
  status: BatchStatus;
  isDeleted?: boolean;
  createdAt: string;
}

export interface IInventoryItem {
  _id: string;
  name: string;
  sku: string;
  unit: 'g' | 'ml' | 'piece' | 'kg' | 'l';
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  minThreshold: number;
  costPerUnit: number;
  branchId: string;
  isActive: boolean;
  lastRestockedAt: string;
  stockBatches: IStockBatch[];
  totalStock?: number;
  createdAt?: string;
  updatedAt?: string;
  expiringBatches?: IStockBatch[];
}

export interface IRecipeIngredient {
  inventoryItemId: string | IInventoryItem;
  quantityRequired: number;
  unit: string;
}

export interface IRecipe {
  _id: string;
  productId: string | IMenuItem;
  branchId: string;
  ingredients: IRecipeIngredient[];
  createdAt: string;
  updatedAt: string;
}

export interface IStockLog {
  _id: string;
  type: 'IN' | 'OUT';
  source: 'ORDER' | 'MANUAL' | 'WASTAGE' | 'PURCHASE';
  itemId: string | IInventoryItem;
  quantity: number;
  referenceId?: string;
  createdBy: string | UserData;
  branchId: string;
  createdAt: string;
  updatedAt: string;
}


