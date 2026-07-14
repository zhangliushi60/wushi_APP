/**
 * useQuiz Hook — 答题状态管理
 *
 * 封装刷题过程的完整业务逻辑：
 * - 加载题目列表（按章节/领域筛选）
 * - 选项选择 → 判分提交 → 结果回写 store
 * - 题目导航（上一题/下一题/跳转答题卡）
 * - 收藏切换
 * - 答题耗时统计
 * - 中断恢复提示
 *
 * 依赖：
 * - useQuizStore (Zustand)   — 本地状态持久化
 * - quizService              — API 请求
 * - useAuth (authStore)      — 获取 userId
 */
import { useState, useCallback, useRef, useEffect } from 'react';
import { useQuizStore } from '../stores/quizStore';
import { useAuthStore } from '../stores/authStore';
import { quizService } from '../services/quizService';
import { storage } from '../utils/storage';
import type { Question, QuizResult } from '../types/quiz.types';
import type { SubmitAnswerResult } from '../services/quizService';

/** 答题来源类型 */
export type QuizSource = 'practice' | 'error_review';

export interface UseQuizOptions {
  /** 章节/知识领域 ID */
  chapterId?: string;
  /** 难度筛选（可选） */
  difficulty?: number;
  /** 答题来源 */
  source?: QuizSource;
  /** 自动恢复提示回调 */
  onResumePrompt?: (callback: () => void) => void;
}

export function useQuiz(options: UseQuizOptions = {}) {
  const { chapterId, difficulty, source = 'practice', onResumePrompt } = options;

  // ====== Store ======
  const userId = useAuthStore((s) => s.user?.id);
  const {
    questions, currentIndex, answers, favorites, results,
    isLoading, isFinished,
    setLoading, setQuestions, setCurrentIndex,
    setAnswer, toggleFavorite, addResult,
    resetQuiz, markFinished,
    answeredCount, correctCount, accuracy, currentProgress, hasCurrentAnswer,
  } = useQuizStore();

  // ====== Local State ======
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ====== Timer ======
  const startTimeRef = useRef<number>(Date.now());

  /** 当前题目 */
  const currentQuestion: Question | undefined = questions[currentIndex];

  /** 当前题目的用户答案 */
  const currentUserAnswer: string | undefined = currentQuestion
    ? answers[currentQuestion.id]
    : undefined;

  // ====== 加载题目 ======
  const loadQuestions = useCallback(async (loadChapterId?: string) => {
    const targetChapter = loadChapterId || chapterId;
    if (!targetChapter) return;

    setLoading(true);
    setError(null);

    try {
      const res = await quizService.getQuestions({
        chapterId: targetChapter,
        difficulty,
      });

      if (res.code === 0 || res.code === 200) {
        // 适配服务端返回的 QuestionListItem → 前端 Question 类型
        const list = (res.data?.list || []).map((item: any) => ({
          id: item.id,
          subject: item.subject || 'COMPREHENSIVE',
          knowledgeArea: item.knowledgeArea || '',
          difficulty: item.difficulty || 3,
          type: item.type || 'SINGLE_CHOICE',
          year: item.year || new Date().getFullYear(),
          chapterOrder: item.chapterOrder ?? null,
          content: typeof item.content === 'string' ? JSON.parse(item.content) : (item.content || {}),
          answer: item.answer || '',
          tags: item.tags || '',
          _userAnswer: undefined,
          _isCorrect: undefined,
          _isFavorited: false,
        })) as Question[];

        setQuestions(list);

        // 检查是否有中断进度可恢复
        const saved = await storage.getData(storage.KEYS.QUIZ_PROGRESS);
        if (saved && list.length > 0) {
          try {
            const progress = JSON.parse(saved);
            if (progress.chapterId === targetChapter && progress.currentIndex > 0) {
              onResumePrompt?.(() => {
                setCurrentIndex(progress.currentIndex);
              });
            }
          } catch { /* ignore */ }
        }
      } else {
        setError('加载题目失败');
      }
    } catch (e: any) {
      setError(e.message || '网络异常，加载题目失败');
    }
  }, [chapterId, difficulty, setLoading, setQuestions, setCurrentIndex, onResumePrompt]);

  // ====== 选择选项 ======
  const selectOption = useCallback((option: string) => {
    if (!currentQuestion || isSubmitting) return;
    setAnswer(currentQuestion.id, option);
  }, [currentQuestion, isSubmitting, setAnswer]);

  // ====== 提交答案 ======
  const submitAnswer = useCallback(async (): Promise<SubmitAnswerResult | null> => {
    if (!currentQuestion || !currentUserAnswer) return null;
    if (!userId) { setError('请先登录'); return null; }

    // 防止重复提交
    const alreadySubmitted = results.find(r => r.questionId === currentQuestion.id);
    if (alreadySubmitted) return null;

    setIsSubmitting(true);
    setError(null);

    const durationSec = Math.round((Date.now() - startTimeRef.current) / 1000);

    try {
      const res = await quizService.submitAnswer(
        currentQuestion.id,
        currentUserAnswer as 'A' | 'B' | 'C' | 'D',
        durationSec,
        source,
      );

      const resultData = res.data?.result;
      if (resultData) {
        const result: QuizResult = {
          questionId: currentQuestion.id,
          isCorrect: resultData.isCorrect,
          userAnswer: resultData.userAnswer,
          correctAnswer: resultData.correctAnswer,
        };
        addResult(result);
        setIsSubmitting(false);
        startTimeRef.current = Date.now(); // 重置计时器
        return resultData;
      }

      setIsSubmitting(false);
      return null;
    } catch (e: any) {
      setError(e.message || '提交失败');
      setIsSubmitting(false);
      return null;
    }
  }, [currentQuestion, currentUserAnswer, userId, results, source, addResult]);

  // ====== 导航 ======
  const goNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      startTimeRef.current = Date.now();
    }
  }, [currentIndex, questions.length, setCurrentIndex]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      startTimeRef.current = Date.now();
    }
  }, [currentIndex, setCurrentIndex]);

  const jumpTo = useCallback((index: number) => {
    if (index >= 0 && index < questions.length) {
      setCurrentIndex(index);
      startTimeRef.current = Date.now();
    }
  }, [questions.length, setCurrentIndex]);

  // ====== 收藏 ======
  const toggleFav = useCallback(() => {
    if (currentQuestion) {
      toggleFavorite(currentQuestion.id);
    }
  }, [currentQuestion, toggleFavorite]);

  // ====== 交卷 ======
  const finishQuiz = useCallback(() => {
    markFinished();
  }, [markFinished]);

  // ====== 重置 ======
  const reset = useCallback(() => {
    resetQuiz();
    setError(null);
    setIsSubmitting(false);
    startTimeRef.current = Date.now();
  }, [resetQuiz]);

  // ====== 自动保存答题进度 ======
  useEffect(() => {
    if (!chapterId || questions.length === 0) return;
    const progress = {
      chapterId,
      currentIndex,
      timestamp: Date.now(),
    };
    storage.setData(storage.KEYS.QUIZ_PROGRESS, JSON.stringify(progress)).catch(() => {});
  }, [chapterId, currentIndex, questions.length]);

  // ====== 当前题目是否已提交 ======
  const isCurrentSubmitted = currentQuestion
    ? !!results.find(r => r.questionId === currentQuestion.id)
    : false;

  // ====== 当前题目判分结果 ======
  const currentResult = currentQuestion
    ? results.find(r => r.questionId === currentQuestion.id)
    : undefined;

  return {
    // --- 数据 ---
    /** 全部题目列表 */
    questions,
    /** 当前题目 */
    currentQuestion,
    /** 当前索引（第几题） */
    currentIndex,
    /** 总题数 */
    totalCount: questions.length,

    // --- 作答状态 ---
    /** 用户所有作答 */
    answers,
    /** 当前题的用户答案 */
    currentUserAnswer,
    /** 当前题是否已提交判分 */
    isCurrentSubmitted,
    /** 当前题判分结果（提交后才有） */
    currentResult,
    /** 是否正在提交 */
    isSubmitting,

    // --- 收藏 ---
    /** 当前题是否已收藏 */
    isFavorited: currentQuestion ? !!favorites[currentQuestion.id] : false,

    // --- 统计 ---
    /** 已答题数 */
    answeredCount: answeredCount(),
    /** 正确数 */
    correctCount: correctCount(),
    /** 正确率 (0-100) */
    accuracy: accuracy(),
    /** 当前进度 (0-100) */
    progress: currentProgress(),
    /** 当前题是否有作答 */
    hasCurrentAnswer: hasCurrentAnswer(),

    // --- 状态 ---
    isLoading,
    isFinished,
    error,

    // --- 操作 ---
    loadQuestions,
    selectOption,
    submitAnswer,
    goNext,
    goPrev,
    jumpTo,
    toggleFav: toggleFav,
    finishQuiz,
    reset,
  };
}

export default useQuiz;
