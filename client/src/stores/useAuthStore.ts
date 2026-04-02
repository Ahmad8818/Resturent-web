import { create } from 'zustand';
import { User } from '@/types/order';

interface AuthStore {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    login: (user: User, token: string) => void;
    logout: () => void;
    getMockUser: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
    user: null,
    token: null,
    isAuthenticated: false,

    login: (user, token) => {
        console.log('[Auth] User logged in:', user.email);
        console.log('[Auth] Attaching Mock JWT to headers: Bearer', token.substring(0, 10) + '...');
        set({ user, token, isAuthenticated: true });
    },

    logout: () => {
        console.log('[Auth] User logged out');
        set({ user: null, token: null, isAuthenticated: false });
    },

    getMockUser: () => {
        const mockUser: User = {
            id: 'user_mock_123',
            name: 'John Guest',
            email: 'guest@example.com',
            phone: '+1 234 567 890',
            avatar: { url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100&q=80', public_id: '' }
        };
        const mockToken = 'mock_jwt_token_for_simulated_requests';

        console.log('[Auth] Clerk not detected, using mock flow');
        useAuthStore.getState().login(mockUser, mockToken);
    }
}));
