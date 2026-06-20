import React, { createContext, useState, useCallback, useEffect } from 'react';
import { authApiService } from '../services/authApi';
import { UserData } from '../types';

export interface AuthContextType {
    user: UserData | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
    login: (email: string, password: string) => Promise<UserData>;
    signup: (name: string, email: string, password: string, phone?: string) => Promise<UserData>;
    verifyEmail: (email: string, otp: string) => Promise<void>;
    logout: () => Promise<void>;
    forgotPassword: (email: string) => Promise<void>;
    resetPassword: (email: string, otp: string, newPassword: string) => Promise<void>;
    googleLogin: (idToken: string) => Promise<UserData>;
    updateProfile: (updates: Partial<UserData>) => Promise<UserData>;
    updateAvatar: (file: File) => Promise<any>;
    fetchProfile: () => Promise<void>;
    clearError: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<UserData | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch user profile from storage or backend
    const fetchProfile = useCallback(async () => {
        try {
            setIsLoading(true);
            const storedUser = localStorage.getItem('currentUser');
            if (storedUser) {
                const userData = JSON.parse(storedUser);
                setUser(userData);
                setIsAuthenticated(true);
            } else if (localStorage.getItem('accessToken')) {
                // Token exists but no stored user - fetch from backend
                const response = await authApiService.getProfile();
                if (response.data?.user) {
                    setUser(response.data.user);
                    localStorage.setItem('currentUser', JSON.stringify(response.data.user));
                    setIsAuthenticated(true);
                }
            }
        } catch (err) {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('currentUser');
            setUser(null);
            setIsAuthenticated(false);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Initialize auth state on mount
    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    const clearError = useCallback(() => setError(null), []);

    const login = useCallback(
        async (email: string, password: string): Promise<UserData> => {
            try {
                setError(null);
                setIsLoading(true);
                const response = await authApiService.login({ email, password });

                if (response.data?.user) {
                    setUser(response.data.user);
                    localStorage.setItem('currentUser', JSON.stringify(response.data.user));
                    setIsAuthenticated(true);
                    return response.data.user;
                }
                throw new Error('No user data returned');
            } catch (err) {
                const errorMsg = (err as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || 'Login failed';
                setError(errorMsg);
                throw err;
            } finally {
                setIsLoading(false);
            }
        },
        [],
    );

    const signup = useCallback(
        async (name: string, email: string, password: string, phone?: string): Promise<UserData> => {
            try {
                setError(null);
                setIsLoading(true);
                const response = await authApiService.register({ name, email, password, phone });

                if (response.data?.user) {
                    setUser(response.data.user);
                    localStorage.setItem('currentUser', JSON.stringify(response.data.user));
                    setIsAuthenticated(true);
                    return response.data.user;
                }
                throw new Error('No user data returned');
            } catch (err) {
                const errorMsg = (err as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || 'Signup failed';
                setError(errorMsg);
                throw err;
            } finally {
                setIsLoading(false);
            }
        },
        [],
    );

    const verifyEmail = useCallback(
        async (email: string, otp: string): Promise<void> => {
            try {
                setError(null);
                setIsLoading(true);
                await authApiService.verifyEmail({ email, otp });
            } catch (err) {
                const errorMsg = (err as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || 'Email verification failed';
                setError(errorMsg);
                throw err;
            } finally {
                setIsLoading(false);
            }
        },
        [],
    );

    // const logout = useCallback(async (): Promise<void> => {
    //     try {
    //         setError(null);
    //         await authApiService.logout();
    //         setUser(null);
    //         setIsAuthenticated(false);
    //     } catch (err) {
    //         const errorMsg = (err as Error).message || 'Logout failed';
    //         setError(errorMsg);
    //         throw err;
    //     }
    // }, []);


    const logout = useCallback(async (): Promise<void> => {

    try {

        setError(null);

        await authApiService.logout();

    } catch(err){

        console.log(err);

    } finally {

        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('currentUser');
        localStorage.removeItem('lastSelectedBranchId');

        setUser(null);
        setIsAuthenticated(false);

    }

}, []);

    const forgotPassword = useCallback(
        async (email: string): Promise<void> => {
            try {
                setError(null);
                setIsLoading(true);
                await authApiService.forgotPassword(email);
            } catch (err) {
                const errorMsg = (err as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || 'Request failed';
                setError(errorMsg);
                throw err;
            } finally {
                setIsLoading(false);
            }
        },
        [],
    );

    const resetPassword = useCallback(
        async (email: string, otp: string, newPassword: string): Promise<void> => {
            try {
                setError(null);
                setIsLoading(true);
                await authApiService.resetPassword({ email, otp, newPassword });
            } catch (err) {
                const errorMsg = (err as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || 'Password reset failed';
                setError(errorMsg);
                throw err;
            } finally {
                setIsLoading(false);
            }
        },
        [],
    );

    const googleLogin = useCallback(
        async (idToken: string): Promise<UserData> => {
            try {
                setError(null);
                setIsLoading(true);
                const response = await authApiService.googleAuth(idToken);

                if (response.data?.user) {
                    setUser(response.data.user);
                    localStorage.setItem('currentUser', JSON.stringify(response.data.user));
                    setIsAuthenticated(true);
                    return response.data.user;
                }
                throw new Error('No user data returned');
            } catch (err) {
                const errorMsg = (err as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || 'Google login failed';
                setError(errorMsg);
                throw err;
            } finally {
                setIsLoading(false);
            }
        },
        [],
    );

    const updateProfile = useCallback(
        async (updates: Partial<UserData>): Promise<UserData> => {
            try {
                setError(null);
                setIsLoading(true);
                const response = await authApiService.updateProfile(updates);

                if (response.data?.user) {
                    setUser(response.data.user);
                    localStorage.setItem('currentUser', JSON.stringify(response.data.user));
                    return response.data.user;
                }
                throw new Error('No user data returned');
            } catch (err) {
                const errorMsg = (err as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || 'Update failed';
                setError(errorMsg);
                throw err;
            } finally {
                setIsLoading(false);
            }
        },
        [],
    );

    const updateAvatar = useCallback(
        async (file: File): Promise<any> => {
            try {
                setError(null);
                setIsLoading(true);
                const response = await authApiService.updateAvatar(file);

                if (response.data?.user?.avatar && user) {
                    const avatarUrl = response.data.user.avatar;
                    const updatedUser = { ...user, avatar: avatarUrl };
                    setUser(updatedUser);
                    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
                    return avatarUrl;
                }
                throw new Error('Avatar update failed');
            } catch (err) {
                const errorMsg = (err as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || 'Avatar upload failed';
                setError(errorMsg);
                throw err;
            } finally {
                setIsLoading(false);
            }
        },
        [user],
    );

    const value: AuthContextType = {
        user,
        isAuthenticated,
        isLoading,
        error,
        login,
        signup,
        verifyEmail,
        logout,
        forgotPassword,
        resetPassword,
        googleLogin,
        updateProfile,
        updateAvatar,
        fetchProfile,
        clearError,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = React.useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
