import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosError, AxiosResponse } from 'axios';
import { 
    LoginCredentials, 
    SignupCredentials, 
    UserData, 
    AuthResponse,
    ApiResponse,
    AuthResponseData
} from '../types';

export interface VerifyEmailPayload {
    email: string;
    otp: string;
}

export interface ResetPasswordPayload {
    email: string;
    otp: string;
    newPassword: string;
}

// Create axios instance
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const authApi: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true, // Send cookies with requests
});

// Store for managing tokens
let tokens = {
    access: localStorage.getItem('accessToken') || '',
    refresh: localStorage.getItem('refreshToken') || '',
};

// Request interceptor - Attach access token to every request
authApi.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const accessToken = tokens.access || localStorage.getItem('accessToken');
        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
    },
    (error) => Promise.reject(error),
);

// Response interceptor - Handle token refresh
// Response interceptor - Handle token refresh
let isRefreshing = false;
let failedQueue: Array<{ 
    resolve: (token: string | null) => void; 
    reject: (error: AxiosError | Error) => void 
}> = [];

const processQueue = (error: AxiosError | Error | null, token: string | null = null) => {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    isRefreshing = false;
    failedQueue = [];
};

authApi.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const config = error.config as InternalAxiosRequestConfig & { retry?: boolean };

        // Only retry once per request
        if (config.retry) {
            return Promise.reject(error);
        }

        if (error.response?.status === 401 && !config.retry) {
            if (isRefreshing) {
                // Queue requests while refresh is in progress
                return new Promise((resolve, reject) => {
                    failedQueue.push({
                        resolve: (token) => {
                            config.headers.Authorization = `Bearer ${token}`;
                            resolve(authApi(config));
                        },
                        reject,
                    });
                });
            }

            isRefreshing = true;
            config.retry = true;

            const refreshToken = tokens.refresh || localStorage.getItem('refreshToken');
            if (!refreshToken) {
                // No refresh token available - logout user
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                localStorage.removeItem('currentUser');
                window.location.href = '/login';
                return Promise.reject(error);
            }
            try {
                const response = await axios.post<ApiResponse<AuthResponseData>>(`${API_BASE_URL}/auth/refresh-token`, {
                    refreshToken,
                });

                const newAccessToken = response.data.data.accessToken;
                const user = response.data.data.user;
                
                tokens.access = newAccessToken;
                localStorage.setItem('accessToken', newAccessToken);

                // Update user data if returned from refresh endpoint
                if (user) {
                  localStorage.setItem('currentUser', JSON.stringify(user));
                }

                config.headers.Authorization = `Bearer ${newAccessToken}`;
                processQueue(null, newAccessToken);
                return authApi(config);
            } catch (err) {
                processQueue(err as Error, null);
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                localStorage.removeItem('currentUser');
                window.location.href = '/login';
                return Promise.reject(err);
            }
        }

        return Promise.reject(error);
    },
);

// Auth API functions
export const authApiService = {
    // Register new user
    register: async (credentials: SignupCredentials): Promise<AuthResponse> => {
        const response = await authApi.post('/auth/register', credentials);
        const resData = response.data;
        
        const accessToken = resData.data?.accessToken;
        const refreshToken = resData.data?.refreshToken;

        if (accessToken) {
            tokens.access = accessToken;
            localStorage.setItem('accessToken', accessToken);
        }
        if (refreshToken) {
            tokens.refresh = refreshToken;
            localStorage.setItem('refreshToken', refreshToken);
        }

        return resData;
    },

    // Verify email with OTP
    verifyEmail: async (payload: VerifyEmailPayload): Promise<ApiResponse<null>> => {
        const response = await authApi.post<ApiResponse<null>>('/auth/verify-email', payload);
        return response.data;
    },

    // Login user
    login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
        const response = await authApi.post('/auth/login', credentials);
        const resData = response.data;

        const accessToken = resData.data?.accessToken;
        if (accessToken) {
            tokens.access = accessToken;
            localStorage.setItem('accessToken', accessToken);
        }

        return resData;
    },

    // Logout user
    logout: async (): Promise<ApiResponse<null>> => {
        try {
            const response = await authApi.post<ApiResponse<null>>('/auth/logout');
            tokens.access = '';
            tokens.refresh = '';
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('currentUser');
            return response.data;
        } catch (error) {
            // Clear tokens even if logout fails
            tokens.access = '';
            tokens.refresh = '';
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('currentUser');
            throw error;
        }
    },

    // Forgot password
    forgotPassword: async (email: string): Promise<ApiResponse<null>> => {
        const response = await authApi.post<ApiResponse<null>>('/auth/forgot-password', { email });
        return response.data;
    },

    // Reset password
    resetPassword: async (payload: ResetPasswordPayload): Promise<ApiResponse<null>> => {
        const response = await authApi.post<ApiResponse<null>>('/auth/reset-password', payload);
        return response.data;
    },

    // Google OAuth login
    googleAuth: async (userData: { name: string; email: string; avatar?: string }): Promise<AuthResponse> => {
        const response = await authApi.post('/auth/google', userData);
        const data = response.data;

        if (data.accessToken) {
            tokens.access = data.accessToken;
            localStorage.setItem('accessToken', data.accessToken);
        }

        return data;
    },

    // Get current user profile
    getProfile: async (): Promise<ApiResponse<{ user: UserData }>> => {
        const response = await authApi.get<ApiResponse<{ user: UserData }>>('/auth/me');
        return response.data;
    },

    // Update profile
    updateProfile: async (updates: Partial<UserData>): Promise<ApiResponse<{ user: UserData }>> => {
        const response = await authApi.patch<ApiResponse<{ user: UserData }>>('/auth/update-profile', updates);
        return response.data;
    },

    // Update avatar
    updateAvatar: async (file: File): Promise<ApiResponse<{ user: UserData }>> => {
        const formData = new FormData();
        formData.append('avatar', file);
        const response = await authApi.patch<ApiResponse<{ user: UserData }>>('/auth/update-avatar', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    // Set tokens (for external use)
    setTokens: (accessToken: string, refreshToken?: string) => {
        tokens.access = accessToken;
        if (refreshToken) tokens.refresh = refreshToken;
        localStorage.setItem('accessToken', accessToken);
        if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
    },

    // Get current access token
    getAccessToken: () => tokens.access || localStorage.getItem('accessToken'),

    // Clear all tokens
    clearTokens: () => {
        tokens.access = '';
        tokens.refresh = '';
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
    },
};

export default authApi;
