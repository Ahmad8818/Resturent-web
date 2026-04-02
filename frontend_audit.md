# Frontend Client Architecture Audit

## Project Structure
```
client/src/store
├── cartStore.ts
└── productStore.ts
client/src/context
├── AuthContext.tsx
└── CartContext.tsx
client/src/hooks
└── useAuth.ts
client/src/services
├── apiSimulator.ts
└── orderStatusPoller.ts
```

## Source Code

// client/src/store/cartStore.ts

```typescript
import { create } from 'zustand';
import { Product } from '../utils/dummyProducts';

interface CartItem extends Product {
    quantity: number;
}

interface CartState {
    cart: CartItem[];
    addToCart: (product: Product) => void;
    removeFromCart: (productId: string) => void;
    clearCart: () => void;
    getTotalItems: () => number;
    getTotalPrice: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
    cart: [],
    addToCart: (product) => {
        console.log('Adding to cart:', product.name);
        set((state) => {
            const existingItem = state.cart.find((item) => item.id === product.id);
            if (existingItem) {
                return {
                    cart: state.cart.map((item) =>
                        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
                    ),
                };
            }
            return { cart: [...state.cart, { ...product, quantity: 1 }] };
        });
    },
    removeFromCart: (productId) => {
        set((state) => ({
            cart: state.cart.filter((item) => item.id !== productId),
        }));
    },
    clearCart: () => set({ cart: [] }),
    getTotalItems: () => get().cart.reduce((total, item) => total + item.quantity, 0),
    getTotalPrice: () => get().cart.reduce((total, item) => total + item.price * item.quantity, 0),
}));

```

// client/src/store/productStore.ts

```typescript
import { create } from 'zustand';
import { Product, Review } from '../utils/dummyProducts';

interface ProductState {
    selectedProduct: Product | null;
    setSelectedProduct: (product: Product | null) => void;
    addReview: (productId: string, review: Review) => void;
}

export const useProductStore = create<ProductState>((set) => ({
    selectedProduct: null,
    setSelectedProduct: (product) => set({ selectedProduct: product }),
    addReview: (productId, review) => {
        console.log(`Submitting review for product ${productId}:`, review);
        set((state) => {
            if (state.selectedProduct?.id === productId) {
                return {
                    selectedProduct: {
                        ...state.selectedProduct,
                        reviews: [review, ...state.selectedProduct.reviews],
                    },
                };
            }
            return state;
        });
    },
}));

```

// client/src/context/AuthContext.tsx

```typescript
import React, { createContext, useState, useEffect, ReactNode } from 'react';
import api from '../config/api';

export interface IUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: {
    url: string;
    public_id: string;
  };
  role: 'user' | 'admin';
  status: 'Active' | 'Inactive' | 'Suspended';
  verify_email: boolean;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface AuthContextType {
  user: IUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: SignupData) => Promise<void>;
  logout: () => Promise<void>;
  googleLogin: (name: string, email: string, avatar?: string) => Promise<void>;
  updateProfile: (data: UpdateProfileData) => Promise<void>;
  updateAvatar: (file: File) => Promise<void>;
  setUser: (user: IUser | null) => void;
  setAccessToken: (token: string | null) => void;
  refreshAccessToken: () => Promise<void>;
}

export interface SignupData {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface UpdateProfileData {
  name?: string;
  phone?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
  };
}

const defaultContextValue: AuthContextType = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  accessToken: null,
  refreshToken: null,
  login: async () => {},
  signup: async () => {},
  logout: async () => {},
  googleLogin: async () => {},
  updateProfile: async () => {},
  updateAvatar: async () => {},
  setUser: () => {},
  setAccessToken: () => {},
  refreshAccessToken: async () => {},
};

export const AuthContext = createContext<AuthContextType>(defaultContextValue);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<IUser | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);

  // Load tokens from localStorage on mount
  useEffect(() => {
    const storedAccessToken = localStorage.getItem('accessToken');
    const storedRefreshToken = localStorage.getItem('refreshToken');

    if (storedAccessToken && storedRefreshToken) {
      setAccessToken(storedAccessToken);
      setRefreshToken(storedRefreshToken);
      fetchUserData(storedAccessToken);
    } else {
      setIsLoading(false);
    }
  }, []);

  const fetchUserData = async (token: string) => {
    try {
      const response = await api.get('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(response.data.data);
      setIsAuthenticated(true);
    } catch (error) {
      // Token might be invalid, clear storage
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      setAccessToken(null);
      setRefreshToken(null);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    const response = await api.post('/api/auth/login', { email, password });
    const { accessToken: newAccessToken, refreshToken: newRefreshToken, data } = response.data;

    localStorage.setItem('accessToken', newAccessToken);
    localStorage.setItem('refreshToken', newRefreshToken);
    localStorage.setItem('currentUser', JSON.stringify(data));
    setAccessToken(newAccessToken);
    setRefreshToken(newRefreshToken);
    setUser(data);
    setIsAuthenticated(true);
  };

  const signup = async (data: SignupData) => {
    const response = await api.post('/api/auth/register', data);
    const { accessToken: newAccessToken, refreshToken: newRefreshToken, data: userData } = response.data;

    localStorage.setItem('accessToken', newAccessToken);
    localStorage.setItem('refreshToken', newRefreshToken);
    localStorage.setItem('currentUser', JSON.stringify(userData));
    setAccessToken(newAccessToken);
    setRefreshToken(newRefreshToken);
    setUser(userData);
    setIsAuthenticated(true);
  };

  const logout = async () => {
    try {
      await api.post('/api/auth/logout', {}, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
    } catch (error) {
      console.error('Logout error:', error);
    }

    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('currentUser');
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
    setIsAuthenticated(false);
  };

  const googleLogin = async (name: string, email: string, avatar?: string) => {
    const response = await api.post('/api/auth/google', { name, email, avatar });
    const { accessToken: newAccessToken, refreshToken: newRefreshToken, data } = response.data;

    localStorage.setItem('accessToken', newAccessToken);
    localStorage.setItem('refreshToken', newRefreshToken);
    localStorage.setItem('currentUser', JSON.stringify(data));
    setAccessToken(newAccessToken);
    setRefreshToken(newRefreshToken);
    setUser(data);
    setIsAuthenticated(true);
  };

  const refreshAccessToken = async () => {
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await api.post('/api/auth/refresh-token', { refreshToken });
    const { accessToken: newAccessToken } = response.data;

    localStorage.setItem('accessToken', newAccessToken);
    setAccessToken(newAccessToken);
  };

  const updateProfile = async (data: UpdateProfileData) => {
    const response = await api.patch('/api/auth/update-profile', data, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    setUser(response.data.data);
    localStorage.setItem('currentUser', JSON.stringify(response.data.data));
  };

  const updateAvatar = async (file: File) => {
    const formData = new FormData();
    formData.append('avatar', file);

    const response = await api.patch('/api/auth/update-avatar', formData, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'multipart/form-data',
      },
    });
    
    if (user) {
      const updatedUser = { ...user, avatar: response.data.avatar };
      setUser(updatedUser);
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    }
  };

  const setUserWithStorage = (newUser: IUser | null) => {
    setUser(newUser);
    if (newUser) {
      localStorage.setItem('currentUser', JSON.stringify(newUser));
    } else {
      localStorage.removeItem('currentUser');
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    accessToken,
    refreshToken,
    login,
    signup,
    logout,
    googleLogin,
    updateProfile,
    updateAvatar,
    setUser: setUserWithStorage,
    setAccessToken,
    refreshAccessToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

```

// client/src/context/CartContext.tsx

```typescript
import { createContext, useContext, useState, ReactNode } from 'react';
import toast from 'react-hot-toast';

interface CartItem {
    id: number;
    name: string;
    price: number;
    image: string;
    category: string;
    quantity: number;
}

interface CartContextType {
    cartItems: CartItem[];
    addToCart: (item: Omit<CartItem, 'quantity'>) => void;
    removeFromCart: (id: number) => void;
    updateQuantity: (id: number, delta: number) => void;
    clearCart: () => void;
    cartCount: number;
    isCartOpen: boolean;
    setIsCartOpen: (isOpen: boolean) => void;
    toggleCart: () => void;
    cartTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [isCartOpen, setIsCartOpen] = useState(false);

    const addToCart = (item: Omit<CartItem, 'quantity'>) => {
        setCartItems(prev => {
            const existingItem = prev.find(i => i.id === item.id);
            if (existingItem) {
                toast.error('Product already added! Manage quantity in cart.');
                return prev;
            }
            toast.success(`${item.name} added to cart!`);
            return [...prev, { ...item, quantity: 1 }];
        });
    };

    const removeFromCart = (id: number) => {
        setCartItems(prev => prev.filter(item => item.id !== id));
    };

    const updateQuantity = (id: number, delta: number) => {
        setCartItems(prev => prev.map(item => {
            if (item.id === id) {
                const newQuantity = Math.max(1, item.quantity + delta);
                return { ...item, quantity: newQuantity };
            }
            return item;
        }));
    };

    const clearCart = () => {
        setCartItems([]);
    };

    const toggleCart = () => setIsCartOpen(prev => !prev);

    const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
    const cartTotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    return (
        <CartContext.Provider value={{
            cartItems,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart,
            cartCount,
            isCartOpen,
            setIsCartOpen,
            toggleCart,
            cartTotal
        }}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
}

```

// client/src/hooks/useAuth.ts

```typescript
import { useContext } from 'react';
import { AuthContext, AuthContextType } from '../context/AuthContext';

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

```

// client/src/services/apiSimulator.ts

```typescript
import { OrderPayload } from '@/types/order';
import { v4 as uuidv4 } from 'uuid';

/**
 * Simulates a server API call with delay and detailed console logging.
 */
export const simulateApi = async <T>(endpoint: string, payload: any): Promise<T> => {
    const delay = 1500;

    console.log(`[API Request] POST ${endpoint}`);
    console.log('  Payload:', JSON.stringify(payload, null, 2));

    return new Promise((resolve) => {
        setTimeout(() => {
            const response = {
                success: true,
                message: 'Request processed successfully',
                timestamp: new Date().toISOString(),
                data: payload
            } as unknown as T;

            console.log(`[API Response] 200 OK from ${endpoint}`);
            console.log('  Response:', JSON.stringify(response, null, 2));
            resolve(response);
        }, delay);
    });
};

/**
 * Builds a production-ready order payload.
 */
export const buildOrderPayload = (params: Omit<OrderPayload, 'orderId' | 'timestamp' | 'status'>): OrderPayload => {
    const payload: OrderPayload = {
        ...params,
        orderId: uuidv4(),
        timestamp: new Date().toISOString(),
        status: 'pending'
    };

    console.log('[OrderPayload] Composition complete:', payload.orderId);
    return payload;
};

```

// client/src/services/orderStatusPoller.ts

```typescript
import axios, { AxiosInstance } from 'axios';
import { OrderStatus } from '@/types/order';

const API_BASE_URL = 
// process.env.REACT_APP_API_URL || 
'http://localhost:3000/api';

interface OrderStatusResponse {
    status: 'success' | 'error';
    data?: {
        orderId: string;
        orderStatus: OrderStatus;
        updatedAt: string;
    };
    message?: string;
}

/**
 * OrderStatusPoller - REST API polling for order status updates
 * Replaces Socket.IO with setInterval-based polling
 *
 * Usage:
 * const poller = new OrderStatusPoller();
 * poller.startPolling(orderId, (status) => {
 *   console.log('Order status:', status);
 * });
 *
 * // Stop when done
 * poller.stopPolling();
 */
class OrderStatusPoller {
    private pollingInterval: NodeJS.Timeout | null = null;
    private currentOrderId: string | null = null;
    private onStatusChange: ((status: OrderStatus) => void) | null = null;
    private axiosInstance: AxiosInstance;
    private lastStatus: OrderStatus | null = null;
    private pollCount: number = 0;
    private readonly POLL_INTERVAL = 5000; // 5 seconds
    private readonly MAX_POLLS = 288; // 24 hours at 5-second intervals

    constructor() {
        this.axiosInstance = axios.create({
            baseURL: API_BASE_URL,
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json',
            },
        });

        // Add auth token to requests if available
        this.axiosInstance.interceptors.request.use((config) => {
            const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        });
    }

    /**
     * Start polling for order status updates
     */
    startPolling(orderId: string, onStatusChange: (status: OrderStatus) => void) {
        if (this.pollingInterval) {
            console.warn('[OrderPoller] Polling already in progress. Stopping previous polling.');
            this.stopPolling();
        }

        this.currentOrderId = orderId;
        this.onStatusChange = onStatusChange;
        this.pollCount = 0;

        console.log(`[OrderPoller] Starting polling for Order: ${orderId}`);

        // Poll immediately on first call
        this.poll();

        // Then set up interval for subsequent polls
        this.pollingInterval = setInterval(() => {
            this.poll();
        }, this.POLL_INTERVAL);
    }

    /**
     * Single poll operation
     */
    private async poll() {
        if (!this.currentOrderId) return;

        try {
            this.pollCount++;
            const response = await this.axiosInstance.get<OrderStatusResponse>(
                `/orders/${this.currentOrderId}/status`
            );

            if (response.data.status === 'success' && response.data.data) {
                const { orderStatus } = response.data.data;

                // Only trigger callback if status has changed
                if (orderStatus !== this.lastStatus) {
                    console.log(`[OrderPoller] Order ${this.currentOrderId} status changed: ${this.lastStatus} → ${orderStatus}`);
                    this.lastStatus = orderStatus;
                    if (this.onStatusChange) {
                        this.onStatusChange(orderStatus);
                    }
                }

                // Stop polling if order reaches a final state
                if (orderStatus === 'delivered' || orderStatus === 'cancelled') {
                    console.log(`[OrderPoller] Order reached final status: ${orderStatus}. Stopping polling.`);
                    this.stopPolling();
                }

                // Safety check: stop after MAX_POLLS to prevent infinite polling
                if (this.pollCount >= this.MAX_POLLS) {
                    console.warn(`[OrderPoller] Reached max polling attempts (${this.MAX_POLLS}). Stopping.`);
                    this.stopPolling();
                }
            }
        } catch (error) {
            if (axios.isAxiosError(error)) {
                if (error.response?.status === 404) {
                    console.error(`[OrderPoller] Order not found (${this.currentOrderId})`);
                    this.stopPolling();
                } else if (error.response?.status === 403) {
                    console.error(`[OrderPoller] Permission denied to view order (${this.currentOrderId})`);
                    this.stopPolling();
                } else {
                    console.warn(`[OrderPoller] Poll attempt ${this.pollCount} failed:`, error.message);
                }
            } else {
                console.warn(`[OrderPoller] Unexpected error during polling:`, error);
            }
        }
    }

    /**
     * Stop polling and clean up resources
     */
    stopPolling() {
        if (this.pollingInterval) {
            clearInterval(this.pollingInterval);
            this.pollingInterval = null;
        }
        console.log(`[OrderPoller] Polling stopped (${this.pollCount} polls completed)`);
        this.currentOrderId = null;
        this.onStatusChange = null;
        this.lastStatus = null;
        this.pollCount = 0;
    }

    /**
     * Check if polling is currently active
     */
    isPolling(): boolean {
        return this.pollingInterval !== null;
    }

    /**
     * Get the number of polls completed
     */
    getPollCount(): number {
        return this.pollCount;
    }
}

export const orderStatusPoller = new OrderStatusPoller();

```

