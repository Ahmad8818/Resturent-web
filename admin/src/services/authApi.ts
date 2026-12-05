import axios from 'axios';
import { attachSession, baseURL } from '../config/api';
import { canOpenPanel, staffContact } from '../routes/staffAccess';
import { 
    LoginCredentials, 
    SignupCredentials, 
    UserData, 
    AuthResponse,
    ApiResponse,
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

const authApi = axios.create({baseURL, withCredentials: true});
attachSession(authApi);

async function staffSignIn(path: string, payload: object): Promise<AuthResponse> {
    const { data } = await authApi.post<AuthResponse>(path, payload);
    if (!canOpenPanel(data.data?.user) || !data.data?.accessToken) throw new Error(staffContact);
    localStorage.setItem('accessToken', data.data.accessToken);
    return data;
}

// Auth API functions
export const authApiService = {
    // Register new user
    register: async (credentials: SignupCredentials): Promise<AuthResponse> => {
        const response = await authApi.post('/auth/register', credentials);
        return response.data;
    },

    // Verify email with OTP
    verifyEmail: async (payload: VerifyEmailPayload): Promise<ApiResponse<null>> => {
        const response = await authApi.post<ApiResponse<null>>('/auth/verify-email', payload);
        return response.data;
    },

    // Login user
    login: (credentials: LoginCredentials) => staffSignIn('/auth/login', { ...credentials, portal: 'staff' }),
    verifyStaffLogin: (email: string, challenge: string, otp: string) =>
        staffSignIn('/auth/staff/verify-email', { email, challenge, otp }),
    resendStaffCode: async (email: string, challenge: string) => {
        const { data } = await authApi.post<ApiResponse<{ challenge: string }>>('/auth/staff/resend-verification', { email, challenge });
        return data.data.challenge;
    },

    // Logout user
    logout: async (): Promise<ApiResponse<null>> => {
        const response = await authApi.post<ApiResponse<null>>('/auth/logout');
        return response.data;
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
    googleAuth: (idToken: string, otp?: string) => staffSignIn('/auth/google', { idToken, otp, portal: 'staff' }),

    // Get current user profile
    getProfile: async (): Promise<ApiResponse<{ user: UserData }>> => {
        const {data} = await authApi.get<ApiResponse<UserData>>('/auth/staff/me');
        return {...data, data: {user: data.data}};
    },

    // Update profile
    updateProfile: async (updates: Partial<UserData>): Promise<ApiResponse<{ user: UserData }>> => {
        const {data} = await authApi.patch<ApiResponse<UserData>>('/auth/update-profile', updates);
        return {...data, data: {user: data.data}};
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
        localStorage.setItem('accessToken', accessToken);
        if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
    },

    // Get current access token
    getAccessToken: () => localStorage.getItem('accessToken'),

    // Clear all tokens
    clearTokens: () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
    },
};

export default authApi;
