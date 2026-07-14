/**
 * 答题进度状态管理 (Zustand)
 * 
 * 管理刷题过程中的全部状态：
 * - 题目列表
 * - 当前索引位置
 * - 用户每道题的作答记录
 * - 收藏标记
 * - 判分结果
 * 
 * 支持中断恢复：
 * - 通过 AsyncStorage 持久化当前答题进度
 * - 下次进入同一章节时提示"继续上次答题"
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Question, QuizResult } from '../types/quiz.types';

interface QuizState {
  // ====== 数据 ======
  questions: Question[];
  
  // ====== 游标 ======
  currentIndex: number;
  
  // ====== 作答记录 ======
  // key: questionId, value: 选中的选项字母 A/B/C/D
  answers: Record<string, string>;
  
  // ====== 收藏 ======
  favorites: Record<string, boolean>;
  
  // ====== 判分结果 ======
  results: QuizResult[];
  
  // ====== UI状态 ======
  isLoading: boolean;
  isFinished: boolean; // 是否全部答完
  
  // ====== Actions ======
  setLoading: (loading: boolean) => void;
  setQuestions: (questions: Question[]) => void;
  setCurrentIndex: (index: number) => void;
  setAnswer: (questionId: string, answer: string) => void;
  toggleFavorite: (questionId: string) => void;
  addResult: (result: QuizResult) => void;
  resetQuiz: () => void;
  markFinished: () => void;

  // ====== 计算属性（getters）=====
  answeredCount: () => number;
  correctCount: () => number;
  accuracy: () => number;
  currentProgress: () => number;
  hasCurrentAnswer: () => boolean;
}

const initialState = {
  questions: [] as Question[],
  currentIndex: 0,
  answers: {} as Record<string, string>,
  favorites: {} as Record<string, boolean>,
  results: [] as QuizResult[],
  isLoading: false,
  isFinished: false,
};

export const useQuizStore = create<QuizState>()(
  persist(
    (set, get) => ({
      ...initialState,

      setLoading: (loading) => set({ isLoading: loading }),

      setQuestions: (questions) =>
        set({ questions, isLoading: false }),

      setCurrentIndex: (index) =>
        set({ currentIndex: index }),

      setAnswer: (questionId, answer) =>
        set((state) => ({
          answers: { ...state.answers, [questionId]: answer },
        })),

      toggleFavorite: (questionId) =>
        set((state) => ({
          favorites: {
            ...state.favorites,
            [questionId]: !state.favorites[questionId],
          },
        })),

      addResult: (result) =>
        set((state) => ({
          results: [...state.results.filter(r => r.questionId !== result.questionId), result],
        })),

      resetQuiz: () =>
        set(initialState),

      markFinished: () =>
        set({ isFinished: true }),

      // --- 计算属性 ---
      answeredCount: () => Object.keys(get().answers).length,

      correctCount: () =>
        get().results.filter(r => r.isCorrect).length,

      accuracy: () => {
        const s = get();
        if (s.results.length === 0) return 0;
        return Math.round(
          (s.results.filter(r => r.isCorrect).length / s.results.length) * 100
        );
      },

      currentProgress: () => {
        const s = get();
        if (s.questions.length === 0) return 0;
        return Math.round(((s.currentIndex + 1) / s.questions.length) * 100);
      },

      hasCurrentAnswer: () => {
        const s = get();
        const currentQ = s.questions[s.currentIndex];
        return !!currentQ && !!s.answers[currentQ.id];
      },
    }),
    {
      name: 'wushi-quiz-store',
      // 跳过自动 hydration，由 QuizScreen 手动触发以确保数据一致性
      skipHydration: true,
      // 只持久化作答数据用于恢复，不持久化题目内容
      partialize: (state) => ({
        currentIndex: state.currentIndex,
        answers: state.answers,
        favorites: state.favorites,
        results: state.results,
      }),
    }
  )
);

// 默认导出保持兼容，推荐使用命名导出 `import { useQuizStore }`
