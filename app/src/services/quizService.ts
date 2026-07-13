/**
 * 刷题相关API服务
 * 
 * 封装所有刷题模块的HTTP请求：
 * - 章节列表（十大知识领域 + 进度统计）
 * - 题目列表（分页 + 筛选）
 * - 单题详情
 * - 提交答案（判分）
 * - 批量提交
 */
import apiClient from './apiClient';

interface PaginatedParams {
  page?: number;
  limit?: number;
}

export interface GetChaptersResponse {
  code: number;
  data: {
    summary: {
      totalQuestions: number;
      answeredCount: number;
      correctCount: number;
      overallAccuracy: number;
      overallProgress: number;
    };
    chapters: Array<{
      id: string;
      name: string;
      color: string;
      totalQuestions: number;
      answeredCount: number;
      correctCount: number;
      accuracy: number;
      progress: number;
    }>;
  };
}

export interface GetQuestionsParams extends PaginatedParams {
  chapterId?: string;
  difficulty?: number;
}

export interface QuestionListItem {
  id: string;
  knowledgeArea: string;
  difficulty: number;
  type: string;
  year: number | null;
  chapterOrder: number | null;
  answer: string;
  userStatus?: {
    isCorrect: boolean;
    userAnswer: string;
  } | null;
}

export interface GetQuestionsResponse {
  code: number;
  data: {
    list: QuestionListItem[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

export interface QuestionDetail {
  id: string;
  subject: string;
  knowledgeArea: string;
  difficulty: number;
  type: string;
  content: any; // JSON字符串或对象：{ stem, options, points, keyPoints, knowledgeTags }
  answer: string;
  year: number | null;
  chapterOrder: number | null;
  createdAt: string;
  userHistory?: {
    isCorrect: boolean;
    userAnswer: string;
    durationSec: number | null;
    createdAt: string;
  } | null;
}

export interface SubmitAnswerBody {
  answer: 'A' | 'B' | 'C' | 'D';
  durationSec?: number;
  source?: 'practice' | 'error_review';
}

export interface SubmitAnswerResult {
  isCorrect: boolean;
  correctAnswer: string;
  userAnswer: string;
  durationSec: number;
}

export interface SubmitAnswerResponse {
  code: number;
  data: {
    result: SubmitAnswerResult;
    explanation: {
      correctAnswer: string;
      points: string[];
      keyPoints: string[];
      knowledgeTags: string[];
    };
    hasAIExplanation: boolean;
  };
}

export interface BatchSubmitBody {
  answers: Array<{ questionId: string; answer: string; durationSec?: number }>;
}

export const quizService = {
  /**
   * 获取章节列表（十大知识领域 + 用户进度）
   * GET /api/quizzes/chapters
   */
  getChapters: (): Promise<GetChaptersResponse> => {
    return apiClient.get('/api/quizzes/chapters');
  },

  /**
   * 获取题目列表（分页 + 按章节筛选）
   * GET /api/quizzes/questions?chapterId=INTEGRATION&page=1&limit=20
   */
  getQuestions: (params: GetQuestionsParams = {}, signal?: AbortSignal): Promise<GetQuestionsResponse> => {
    return apiClient.get('/api/quizzes/questions', { params, signal } as any);
  },

  /**
   * 获取单题详情（含完整题干和选项）
   * GET /api/quizzes/questions/:id
   */
  getQuestionDetail: (questionId: string) => {
    return apiClient.get(`/api/quizzes/questions/${questionId}`);
  },

  /**
   * 提交答案（核心接口）
   * POST /api/quizzes/questions/:id/submit
   * 
   * 返回：判分结果 + 基础解析 + 是否有AI解析缓存
   */
  submitAnswer: (
    questionId: string,
    answer: 'A' | 'B' | 'C' | 'D',
    durationSec?: number,
    source?: 'practice' | 'error_review'
  ): Promise<SubmitAnswerResponse> => {
    return apiClient.post(`/api/quizzes/questions/${questionId}/submit`, {
      answer,
      durationSec: durationSec || 0,
      source: source || 'practice',
    });
  },

  /**
   * 批量提交答案（交卷场景）
   * POST /api/quizzes/submit-batch
   */
  submitBatchAnswers: (body: BatchSubmitBody) => {
    return apiClient.post('/api/quizzes/submit-batch', body);
  },

  /**
   * 获取章节练习统计
   * GET /api/quizzes/chapters/:chapterId/stats
   */
  getChapterStats: (chapterId: string) => {
    return apiClient.get(`/api/quizzes/chapters/${chapterId}/stats`);
  },
};

export default quizService;
