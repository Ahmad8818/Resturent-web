import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

// Create a configured Axios instance
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Important for cookies if backend uses them for refresh tokens
});

// Request Interceptor
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Attempt to grab token from local storage (or wherever AuthContext stores it)
    const token = localStorage.getItem('token');
    
    // Attach authorization header if token exists
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response Interceptor
apiClient.interceptors.response.use(
  (response) => {
    // Any status code within 2xx triggers this
    return response;
  },
  async (error: AxiosError) => {
    // Any status codes outside 2xx trigger this array
    
    // 401 Unauthorized handling (e.g., token expired)
    if (error.response?.status === 401) {
      // For now, wipe token and force re-auth
      // IF you implement refresh tokens, the logic would go here:
      // 1. Check if we haven't already retried
      // 2. Call /refresh endpoint
      // 3. Retry original request with new token
      
      console.warn('Unauthorized! Clearing tokens & resolving auth state...');
      localStorage.removeItem('token');
      // We rely on AuthContext or a navigation event to reset the UI context.
      // E.g., window.location.href = '/login' (or let React handle it)
    }

    return Promise.reject(error);
  }
);
