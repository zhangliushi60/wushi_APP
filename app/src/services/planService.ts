/**
 * 备考计划 API 服务
 * 千人千面核心：偏好收集、计划生成、打卡、反馈
 */
import apiClient from './apiClient';
import type {
  UserPreference,
  SavePreferenceRequest,
  StudyPlan,
  StudyTask,
  FeedbackType,
} from '../types/plan.types';

const planService = {
  /** 保存备考偏好 */
  savePreferences: (data: SavePreferenceRequest): Promise<{ data: { id: string; onboardingCompleted: boolean } }> =>
    apiClient.post('/api/plans/preferences', data),

  /** 获取备考偏好 */
  getPreferences: (): Promise<{ data: UserPreference | null }> =>
    apiClient.get('/api/plans/preferences'),

  /** 检查是否已完成入门引导 */
  getOnboardingStatus: (): Promise<{ data: { onboardingCompleted: boolean } }> =>
    apiClient.get('/api/plans/preferences/status'),

  /** 生成今日备考计划 */
  generateTodayPlan: (): Promise<{ data: StudyPlan }> =>
    apiClient.post('/api/plans/today'),

  /** 获取今日计划（不重新生成） */
  getTodayPlan: (): Promise<{ data: StudyPlan | null }> =>
    apiClient.get('/api/plans/today'),

  /** 获取历史计划 */
  getPlanHistory: (limit = 7): Promise<{ data: StudyPlan[] }> =>
    apiClient.get('/api/plans/history', { params: { limit } }),

  /** 完成任务打卡 */
  completeTask: (taskId: string, actualMinutes?: number): Promise<{ data: StudyTask }> =>
    apiClient.patch(`/api/plans/tasks/${taskId}/complete`, { actualMinutes }),

  /** 提交任务难度反馈 */
  submitFeedback: (taskId: string, feedback: FeedbackType): Promise<{
    data: { id: string; feedback: string; message: string };
  }> => apiClient.patch(`/api/plans/tasks/${taskId}/feedback`, { feedback }),
};

export default planService;
