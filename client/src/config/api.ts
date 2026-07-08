import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosError, AxiosResponse } from 'axios';

let baseURL = import.meta.env.VITE_API_URL || import.meta.env.VITE_BASE_URL 
// || 'http://localhost:3000/api';

if (baseURL.endsWith('/api')) {
  baseURL = baseURL.slice(0, -4);
}

const api: AxiosInstance = axios.create({
  baseURL,
  withCredentials: true,
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const accessToken = localStorage.getItem('accessToken');
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

let isRefreshing = false;
let failedQueue: Array<{ resolve: (value: any) => void; reject: (reason?: any) => void }> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          if (originalRequest.headers && token) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
          }
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const response = await axios.post(`${baseURL}/api/auth/refresh-token`, {}, { withCredentials: true });
        const { accessToken, user } = response.data.data;

        localStorage.setItem('accessToken', accessToken);

        if (user) {
          localStorage.setItem('currentUser', JSON.stringify(user));
        }

        api.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;

        processQueue(null, accessToken);
        return api(originalRequest);
      } catch (err) {
        processQueue(err, null);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('currentUser');
        window.location.href = '/login';
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);
// note: test code 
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

  return api.get(`/api/bookings/available?${queryParams.toString()}`);
};


export const createBooking = (data: any) => api.post('/api/bookings', data);

export const getChefs = () => api.get('/api/chefs');
export const getChefById = (id: string) => api.get(`/api/chefs/${id}`);
export const getOrderById = (id: string) => api.get(`/api/orders/${id}`);

export default api;