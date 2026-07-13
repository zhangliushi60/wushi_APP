/**
 * useAuth Hook - 登录状态管理
 * 封装登录/登出/Token刷新逻辑
 */
import { useCallback } from 'react';
import { useAuthStore } from '../stores/authStore';
import { authService } from '../services/authService';
import { RootStackParamList } from '../navigation/navigationTypes';

/** 登录状态和操作方法Hook */
export function useAuth() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  
  const login = useCallback(async (phone: string, code: string) => {
    return await authService.login({ phone, smsCode: code });
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, [setUser]);

  /** 是否已登录 */
  const isLoggedIn = !!user;
  
  /** 是否是会员(含试用) */
  const isMember = user?.memberType === 'PAID' || user?.memberType === 'TRIAL';

  return { user, isMember, isLoggedIn, login, logout };
}
