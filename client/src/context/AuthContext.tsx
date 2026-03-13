import React, { createContext, useState, useEffect, ReactNode } from 'react';
import api from '../config/api';

export interface IUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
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
