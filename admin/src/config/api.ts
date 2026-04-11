import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosError, AxiosResponse } from 'axios';

let baseURL = import.meta.env.VITE_API_URL || import.meta.env.VITE_BASE_URL || 'http://localhost:3000/api';

// Strip trailing /api to prevent double-pathing (e.g. /api/api/...)
// because API endpoints in the app already start with /api
if (baseURL.endsWith('/api')) {
  baseURL = baseURL.slice(0, -4);
}

const api: AxiosInstance = axios.create({
  baseURL,
  withCredentials: true
});

// Request interceptor: Inject auth token + branch context for TRL
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const accessToken = localStorage.getItem('accessToken');
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    // TRL: Inject x-branch-id so tenantContext middleware can pick it up.
    // Backend falls back to DEFAULT_RESTAURANT_ID if this is absent.
    const currentUserRaw = localStorage.getItem('currentUser');
    if (currentUserRaw) {
      try {
        const user = JSON.parse(currentUserRaw);
        const branchId = localStorage.getItem('activeBranch')
          ? JSON.parse(localStorage.getItem('activeBranch')!)?._id
          : user?.branchId;
        if (branchId) {
          config.headers['x-branch-id'] = branchId;
        }
      } catch (e) {
        // Silent — backend will use DEFAULT_RESTAURANT_ID
      }
    }

    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

// Response interceptor: Handle token refresh and 401 responses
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
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('currentUser');
          window.location.href = '/login';
          return Promise.reject(error);
        }

        const response = await axios.post(`${baseURL}/auth/refresh-token`, {
          refreshToken,
        });

        const { accessToken, user } = response.data.data;
        localStorage.setItem('accessToken', accessToken);

        // Update user data if returned from refresh endpoint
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
        window.location.href = '/';
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;



