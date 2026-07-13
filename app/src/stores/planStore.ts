/**
 * 备考计划全局状态 (Zustand)
 * 管理今日计划、任务状态、引导进度
 */
import { create } from 'zustand';
import type { StudyPlan, StudyTask, UserPreference, FeedbackType } from '../types/plan.types';
import planService from '../services/planService';

interface PlanState {
  /** 今日学习计划 */
  todayPlan: StudyPlan | null;
  /** 用户偏好 */
  preferences: UserPreference | null;
  /** 是否已通过引导 */
  onboardingCompleted: boolean;
  /** 加载中 */
  loading: boolean;
  /** 最近一次操作错误信息（可被UI消费后清除） */
  error: string | null;

  // Actions
  setTodayPlan: (plan: StudyPlan | null) => void;
  loadTodayPlan: () => Promise<void>;
  generateTodayPlan: () => Promise<StudyPlan | null>;
  completeTask: (taskId: string) => Promise<void>;
  submitFeedback: (taskId: string, feedback: FeedbackType) => Promise<void>;
  checkOnboarding: () => Promise<boolean>;
  savePreferences: (data: Parameters<typeof planService.savePreferences>[0]) => Promise<boolean>;
  /** 清除错误状态 */
  clearError: () => void;
}

export const usePlanStore = create<PlanState>((set, get) => ({
  todayPlan: null,
  preferences: null,
  onboardingCompleted: false,
  loading: false,
  error: null,

  setTodayPlan: (plan) => set({ todayPlan: plan }),
  clearError: () => set({ error: null }),

  /** 加载今日计划（仅获取，不重新生成） */
  loadTodayPlan: async () => {
    set({ loading: true, error: null });
    try {
      const res = await planService.getTodayPlan();
      set({ todayPlan: res.data, loading: false });
    } catch {
      set({ todayPlan: null, loading: false, error: '加载今日计划失败，下拉刷新重试' });
    }
  },

  /** 生成今日计划（强制调用AI） */
  generateTodayPlan: async () => {
    set({ loading: true, error: null });
    try {
      const res = await planService.generateTodayPlan();
      set({ todayPlan: res.data, loading: false });
      return res.data;
    } catch {
      set({ loading: false, error: 'AI计划生成失败，请稍后重试' });
      return null;
    }
  },

  /** 完成任务打卡 */
  completeTask: async (taskId: string) => {
    set({ error: null });
    try {
      await planService.completeTask(taskId);
      // 更新本地状态
      const plan = get().todayPlan;
      if (!plan) return;
      const updatedTasks = plan.tasks.map(t =>
        t.id === taskId ? { ...t, completed: true, completedAt: new Date().toISOString() } : t,
      );
      const completedCount = updatedTasks.filter(t => t.completed).length;
      set({
        todayPlan: {
          ...plan,
          tasks: updatedTasks,
          completedTaskCount: completedCount,
          status: completedCount === plan.totalTaskCount ? 'COMPLETED' : 'ACTIVE',
        },
      });
    } catch {
      set({ error: '打卡失败，请检查网络后重试' });
    }
  },

  /** 提交任务难度反馈 */
  submitFeedback: async (taskId: string, feedback: FeedbackType) => {
    set({ error: null });
    try {
      await planService.submitFeedback(taskId, feedback);
      const plan = get().todayPlan;
      if (!plan) return;
      set({
        todayPlan: {
          ...plan,
          tasks: plan.tasks.map(t =>
            t.id === taskId ? { ...t, feedback } : t,
          ),
        },
      });
    } catch {
      set({ error: '反馈提交失败，请重试' });
    }
  },

  /** 检查是否已完成入门引导 */
  checkOnboarding: async (): Promise<boolean> => {
    try {
      const res = await planService.getOnboardingStatus();
      const completed = res.data.onboardingCompleted;
      set({ onboardingCompleted: completed });
      return completed;
    } catch {
      // 引导状态检查失败时保守返回false（由SplashScreen统一兜底→Login）
      return false;
    }
  },

  /** 保存备考偏好（入门引导完成时调用） */
  savePreferences: async (data) => {
    set({ error: null });
    try {
      await planService.savePreferences(data);
      set({ onboardingCompleted: true });
      return true;
    } catch {
      set({ error: '偏好保存失败，请检查网络后重试' });
      return false;
    }
  },
}));
