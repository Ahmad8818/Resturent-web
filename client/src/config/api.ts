import axios, { type InternalAxiosRequestConfig } from 'axios';
import { createSessionGuard, type RefreshedSession, type SessionRequest } from '../../../shared/browserSession';
import type { CreateBookingRequest, GetAvailabilityResponse } from '@/types/booking';
import { customerApiBase, storefrontSlug } from './storefront';

const baseURL = customerApiBase(import.meta.env.VITE_API_URL || import.meta.env.VITE_BASE_URL);
const session = createSessionGuard(
  () => {
    const slug = storefrontSlug() ?? 'default';
    return JSON.stringify([slug, localStorage.getItem('selectedBranchId:' + slug)]);
  },
  async account => {
    const { data } = await axios.post<{data: RefreshedSession}>(baseURL + '/auth/refresh-token',
      {expectedUserId: account, accessTokenTransport: 'bearer'}, {withCredentials: true});
    return data.data;
  },
  error => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      clearCustomerSession();
      window.location.assign('/login');
    }
  },
);

export function clearCustomerSession() {
  for (const key of ['accessToken','refreshToken','currentUser','guestDetails','localAddresses','restaurant-cart-storage']) localStorage.removeItem(key);
  for (const key of Object.keys(sessionStorage)) {
    if (/^(checkout-attempt|guest-receipt|checkout-guest):/.test(key)) sessionStorage.removeItem(key);
  }
}

export const renewAccessToken = () => session.refresh(session.capture());

export function createStorefrontApi(timeout = 0) {
  const client = axios.create({baseURL, timeout, withCredentials: true});
  client.interceptors.request.use((config: InternalAxiosRequestConfig & SessionRequest) => {
    const accessToken = session.prepare(config);
    // Older callers include the API prefix. The configured base owns it.
    config.url = config.url?.replace(/^\/api(?:\/v1)?(?=\/)/, '');
    if (/^\/(?:public|reviews)(?:\/|$)/.test(config.url || '')) {
      const slug = storefrontSlug();
      if (slug) config.params = { ...config.params, restaurantSlug: slug };
    }
    const receipt = /^\/(?:public\/)?orders\/([^/?]+)(?:\/status)?$/.exec(config.url ?? '');
    if (receipt && config.method === 'get') {
      const token = sessionStorage.getItem('guest-receipt:' + receipt[1]);
      if (token) config.headers.set('x-guest-token', token);
    }
    if (accessToken) config.headers.set('Authorization', 'Bearer ' + accessToken);
    return config;
  }, (error: unknown) => { throw error; }, {synchronous: true});
  client.interceptors.response.use(response => {
    const request: SessionRequest = response.config as InternalAxiosRequestConfig & SessionRequest;
    if (request.browserSession) session.check(request.browserSession);
    return response;
  }, (error: unknown) => {
    if (!axios.isAxiosError(error) || !error.config) throw error;
    const config = error.config;
    return session.retry(config, error.response?.status, error, () => client(config));
  });
  return client;
}

const api = createStorefrontApi();

export const getAvailableTables = (params: {
  date: string;
  time: string;
  guests: number;
  duration?: number;
  branchId?: string;
}) => {
  const queryParams = new URLSearchParams();
  queryParams.set('date', params.date);
  queryParams.set('time', params.time);
  queryParams.set('guests', String(params.guests));
  if (params.duration) queryParams.set('duration', String(params.duration));
  if (params.branchId) queryParams.set('branchId', params.branchId);

  return api.get<{data: GetAvailabilityResponse}>(`/api/public/bookings/available?${queryParams.toString()}`);
};


export const createBooking = (data: CreateBookingRequest) => api.post('/api/public/bookings', data);

export const getChefs = () => api.get('/api/chefs');
export const getChefById = (id: string) => api.get(`/api/chefs/${id}`);
export const getOrderById = (id: string) => api.get(`/api/orders/${id}`);

export default api;
