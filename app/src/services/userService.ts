/**
 * 用户信息服务 — 用户资料、更新昵称头像、学习统计
 */
import apiClient from './apiClient';
import type { UserProfile } from '../types/user.types';

export interface UpdateProfileParams {
  nickname?: string;
  avatar?: string;
}

export interface UserStats {
  totalAnswers: number;
  accuracy: number;
  activeErrorCount: number;
  masteredCount: number;
}

export const userService = {
  /** GET /api/users/profile — 获取个人资料 */
  getProfile: (): Promise<{ success: boolean; data: UserProfile }> => {
    return apiClient.get('/api/users/profile');
  },

  /** PUT /api/users/profile — 更新个人信息 */
  updateProfile: (data: UpdateProfileParams): Promise<{ success: boolean }> => {
    return apiClient.put('/api/users/profile', data);
  },

  /** GET /api/users/stats — 获取学习统计 */
  getStats: (): Promise<{ success: boolean; data: UserStats }> => {
    return apiClient.get('/api/users/stats');
  },
};
