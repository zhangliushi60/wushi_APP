/**
 * 用户认证服务
 * 封装注册、登录、Token管理相关API调用
 */
import apiClient from './apiClient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LoginRequest, LoginResponse } from '../types/user.types';
import { ApiEndpoints } from '../constants/apiEndpoints';

/** API统一响应包装 */
interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

class AuthService {
  /**
   * 发送验证码短信
   */
  async sendVerificationCode(phone: string): Promise<{ success: boolean; devCode?: string }> {
    const res: any = await apiClient.post(ApiEndpoints.auth.sendCode, { phone });
    return { success: res?.success, devCode: res?.data?.devCode };
  }

  /**
   * 手机号+验证码登录
   */
  async login(params: LoginRequest): Promise<LoginResponse> {
    const res = await apiClient.post<any, ApiResponse<LoginResponse>>(ApiEndpoints.auth.login, params);
    const { accessToken, refreshToken, user } = res.data;

    // 持久化存储Token和用户信息
    await AsyncStorage.multiSet([
      ['access_token', accessToken],
      ['refresh_token', refreshToken],
      ['user_info', JSON.stringify(user)],
    ]);

    return res.data;
  }

  /**
   * 刷新Access Token
   */
  async refreshToken(): Promise<LoginResponse> {
    const refreshTokenValue = await AsyncStorage.getItem('refresh_token');
    const res = await apiClient.post<any, ApiResponse<LoginResponse>>(ApiEndpoints.auth.refresh, {
      refreshToken: refreshTokenValue,
    });

    const { accessToken, refreshToken: newRT, user } = res.data;
    await AsyncStorage.multiSet([
      ['access_token', accessToken],
      ['refresh_token', newRT],
      ['user_info', JSON.stringify(user)],
    ]);

    return res.data;
  }

  /**
   * 退出登录
   */
  async logout(): Promise<void> {
    try {
      await apiClient.post(ApiEndpoints.auth.logout);
    } catch {
      // 即使退出API失败也要清理本地数据
    }
    await AsyncStorage.multiRemove(['access_token', 'refresh_token', 'user_info']);
  }

  /**
   * 获取本地缓存的用户信息
   */
  async getStoredUser() {
    const userInfo = await AsyncStorage.getItem('user_info');
    if (userInfo) {
      return JSON.parse(userInfo);
    }
    return null;
  }

  /**
   * 检查是否已登录
   */
  async isLoggedIn(): Promise<boolean> {
    const token = await AsyncStorage.getItem('access_token');
    return !!token;
  }
}

export const authService = new AuthService();
