import { Order, Product, Chef, RevenueDataPoint } from '../types';

export const MOCK_ORDERS: Order[] = [
  { id: '#ORD-001', customer: 'Emma Watson', items: 3, total: 45.50, status: 'Preparing', date: '2026-03-12 18:30' },
  { id: '#ORD-002', customer: 'James Bond', items: 1, total: 15.00, status: 'Delivered', date: '2026-03-12 18:15' },
  { id: '#ORD-003', customer: 'Bruce Wayne', items: 5, total: 120.00, status: 'Pending', date: '2026-03-12 18:45' },
  { id: '#ORD-004', customer: 'Clark Kent', items: 2, total: 32.25, status: 'Ready', date: '2026-03-12 18:20' },
  { id: '#ORD-005', customer: 'Diana Prince', items: 4, total: 78.90, status: 'Delivered', date: '2026-03-12 17:50' },
];

export const MOCK_PRODUCTS: Product[] = [
  { 
    id: 'P1', 
    name: 'Truffle Burger', 
    price: 18.99, 
    category: 'Burgers', 
    rating: 4.8, 
    status: 'Available', 
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=300&q=80' 
  },
  { 
    id: 'P2', 
    name: 'Margherita Pizza', 
    price: 14.50, 
    category: 'Pizza', 
    rating: 4.5, 
    status: 'Available', 
    image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=300&q=80' 
  },
  { 
    id: 'P3', 
    name: 'Lava Cake', 
    price: 8.99, 
    category: 'Desserts', 
    rating: 4.9, 
    status: 'Out of Stock', 
    image: 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&w=300&q=80' 
  },
  { 
    id: 'P4', 
    name: 'Mojito Splash', 
    price: 6.50, 
    category: 'Drinks', 
    rating: 4.6, 
    status: 'Available', 
    image: 'https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=300&q=80' 
  },
];

export const MOCK_CHEFS: Chef[] = [
  { 
    id: 'C1', 
    name: 'Gordon Ramsay', 
    position: 'Head Chef', 
    specialty: 'European', 
    experience: '25 Yrs', 
    image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=150&q=80' 
  },
  { 
    id: 'C2', 
    name: 'Nyesha Arrington', 
    position: 'Sous Chef', 
    specialty: 'Fusion', 
    experience: '12 Yrs', 
    image: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=150&q=80' 
  },
];

export const REVENUE_DATA: RevenueDataPoint[] = [
  { name: 'Mon', revenue: 4000, orders: 240 },
  { name: 'Tue', revenue: 3000, orders: 139 },
  { name: 'Wed', revenue: 5000, orders: 380 },
  { name: 'Thu', revenue: 2780, orders: 190 },
  { name: 'Fri', revenue: 6890, orders: 480 },
  { name: 'Sat', revenue: 8390, orders: 590 },
  { name: 'Sun', revenue: 7490, orders: 430 },
];
