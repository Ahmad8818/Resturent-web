import { createContext } from 'react';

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
  googleLogin: (idToken: string, otp?: string) => Promise<void>;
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
  login: async () => { },
  signup: async () => { },
  logout: async () => { },
  googleLogin: async () => { },
  updateProfile: async () => { },
  updateAvatar: async () => { },
  setUser: () => { },
  setAccessToken: () => { },
  refreshAccessToken: async () => { },
};

export const AuthContext = createContext<AuthContextType>(defaultContextValue);
