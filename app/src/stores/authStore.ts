/**
 * 用户认证全局状态 (Zustand)
 * 管理登录态、用户信息、Token
 */
import { create } from 'zustand';
import { UserProfile } from '../types/user.types';

interface AuthState {
  /** 当前用户信息 */
  user: UserProfile | null;
  /** 是否已加载 */
  isInitialized: boolean;
  
  // Actions
  setUser: (user: UserProfile | null) => void;
  initializeAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isInitialized: false,

  setUser: (user) => set({ user }),

  initializeAuth: async () => {
    try {
      const { authService } = await import('../services/authService');
      const storedUser = await authService.getStoredUser();
      if (storedUser) {
        set({ user: storedUser, isInitialized: true });
      } else {
        set({ user: null, isInitialized: true });
      }
    } catch {
      set({ user: null, isInitialized: true });
    }
  },
}));
