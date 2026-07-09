import { create } from 'zustand';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  twoFAEnabled: boolean;
}

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  toggle2FA: (enabled: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => {
  // Retrieve token and user from localStorage if present
  const storedToken = localStorage.getItem('sentinel_token');
  const storedUser = localStorage.getItem('sentinel_user');
  
  let initialUser: User | null = null;
  if (storedUser) {
    try {
      initialUser = JSON.parse(storedUser);
    } catch {
      localStorage.removeItem('sentinel_user');
    }
  }

  return {
    token: storedToken,
    user: initialUser,
    isAuthenticated: !!storedToken,
    login: (token, user) => {
      localStorage.setItem('sentinel_token', token);
      localStorage.setItem('sentinel_user', JSON.stringify(user));
      set({ token, user, isAuthenticated: true });
    },
    logout: () => {
      localStorage.removeItem('sentinel_token');
      localStorage.removeItem('sentinel_user');
      set({ token: null, user: null, isAuthenticated: false });
    },
    toggle2FA: (enabled) => {
      set((state) => {
        if (!state.user) return state;
        const updatedUser = { ...state.user, twoFAEnabled: enabled };
        localStorage.setItem('sentinel_user', JSON.stringify(updatedUser));
        return { user: updatedUser };
      });
    }
  };
});
