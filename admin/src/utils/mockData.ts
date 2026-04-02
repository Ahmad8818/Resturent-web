import { Order, IMenuItem, IChef, RevenueDataPoint } from '../types';

export const MOCK_PRODUCTS: IMenuItem[] = [];

export const MOCK_CHEFS: IChef[] = [];

export const REVENUE_DATA: RevenueDataPoint[] = [
  { name: 'Mon', revenue: 4000, orders: 240 },
  { name: 'Tue', revenue: 3000, orders: 139 },
  { name: 'Wed', revenue: 5000, orders: 380 },
  { name: 'Thu', revenue: 2780, orders: 190 },
  { name: 'Fri', revenue: 6890, orders: 480 },
  { name: 'Sat', revenue: 8390, orders: 590 },
  { name: 'Sun', revenue: 7490, orders: 430 },
];
