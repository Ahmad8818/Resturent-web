import { AuthContext, type AuthContextType, type IUser, type UpdateProfileData, type SignupData } from './AuthContext';
import React, { useState, useEffect, ReactNode } from 'react';
import { useLocationStore } from '@/stores/useLocationStore';
import { useCartStore } from '@/stores/useCartStore';
import { useReservationStore } from '@/stores/useReservationStore';
import api, { clearCustomerSession, renewAccessToken } from '../config/api';

function clearCustomerData() {
  useLocationStore.getState().reset();
  useReservationStore.getState().reset();
  useCartStore.setState({items: [], cartByBranch: {}});
  clearCustomerSession();
}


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
    const storedUser = localStorage.getItem('currentUser');

    // refreshToken is an httpOnly cookie — never stored in localStorage.
    // Only check for accessToken to decide whether to re-hydrate the session.
    if (storedAccessToken) {
      setAccessToken(storedAccessToken);
      setIsAuthenticated(true); // Optimistic: assume the token is valid for now

      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (error) {
          console.error("Failed to parse stored user", error);
        }
      }

      // Still fetch the actual user data to verify the token and sync state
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
    } catch {
      if (localStorage.getItem('accessToken') !== token) return;
      setIsAuthenticated(false);
      setUser(null);
      clearCustomerData();
      setAccessToken(null);
      setRefreshToken(null);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    const response = await api.post('/api/auth/login', { email, password });
    // Backend shape: { success, data: { user, accessToken } }
    const { user: userData, accessToken: newAccessToken } = response.data.data;

    if (user && user._id !== userData._id) clearCustomerData();
    localStorage.setItem('accessToken', newAccessToken);
    localStorage.setItem('currentUser', JSON.stringify(userData));
    setAccessToken(newAccessToken);
    setUser(userData);
    setIsAuthenticated(true);
  };

  const signup = async (data: SignupData) => {
    await api.post('/api/auth/register', data);
  };

  const logout = async () => {
    const account = localStorage.getItem('currentUser');
    try {
      await api.post('/api/auth/logout', {}, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
    } catch (error) {
      console.error('Logout error:', error);
    }

    if (account !== localStorage.getItem('currentUser')) return;
    clearCustomerData();
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
    setIsAuthenticated(false);
  };

  const googleLogin = async (idToken: string, otp?: string) => {
    const response = await api.post('/api/auth/google', { idToken, otp });
    // Backend shape: { success, data: { user, accessToken } }
    const { user: userData, accessToken: newAccessToken } = response.data.data;

    if (user && user._id !== userData._id) clearCustomerData();
    localStorage.setItem('accessToken', newAccessToken);
    localStorage.setItem('currentUser', JSON.stringify(userData));
    setAccessToken(newAccessToken);
    setUser(userData);
    setIsAuthenticated(true);
  };

  const refreshAccessToken = async () => {
    const newAccessToken = await renewAccessToken();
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
