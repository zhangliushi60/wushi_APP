/**
 * TypeScript 类型定义 - 刷题模块
 */

/** 题目内容结构 */
export interface QuestionContent {
  stem: string;           // 题干文本
  options: string[];      // A/B/C/D四个选项
  explanation: string;    // 基础解析
}

/** 题目数据 */
export interface Question {
  id: string;
  subject: 'COMPREHENSIVE' | 'CASE_ANALYSIS' | 'ESSAY';
  knowledgeArea: string;  // 中文标签如"整合管理"
  difficulty: number;      // 1-5
  type: 'SINGLE_CHOICE' | 'CASE_ANALYSIS' | 'ESSAY';
  year: number;
  chapterOrder?: number;
  content: QuestionContent;
  answer: string;          // 正确答案 A/B/C/D
  tags?: string;           // 逗号分隔的标签
  /** 前端状态（非服务端返回） */
  _userAnswer?: string;    // 当前用户作答
  _isCorrect?: boolean;    // 是否答对
  _isFavorited?: boolean;  // 是否已收藏
}

/** 章节进度 */
export interface ChapterProgress {
  knowledgeArea: string;
  totalQuestions: number;
  answeredQuestions: number;
  correctCount: number;
  accuracyRate: number;      // 0-100 百分比
}

/** 提交答案请求 */
export interface SubmitAnswerRequest {
  questionId: string;
  userAnswer: string;        // A/B/C/D
  durationSec: number;       // 答题耗时秒数
}

/** 提交答案响应 */
export interface SubmitAnswerResponse {
  isCorrect: boolean;
  correctAnswer: string;
  basicExplanation: {
    answer: string;
    hints: string[];
    knowledgePoints: string[];
  };
}

/** 基础解析 */
export interface BasicExplanation {
  questionId: string;
  correctAnswer: string;
  hints: string[];
  knowledgePoints: string[];
  upgradePrompt: string;    // AI升级引导文案
}

/** 用户学习统计 */
export interface UserStats {
  todayAnswerCount: number;
  todayAccuracy: number;
  totalAnswers: number;
  totalAccuracy: number;
  streakDays: number;        // 连续学习天数
  errorBookCount: number;
}

/** 章节项（来自 GET /quizzes/chapters） */
export interface ChapterItem {
  id: string;
  name: string;
  color: string;
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  accuracy: number;
  progress: number;
}

/** 章节总览统计 */
export interface ChapterSummary {
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  overallAccuracy: number;
  overallProgress: number;
}

/** 判分结果 */
export interface QuizResult {
  questionId: string;
  isCorrect: boolean;
  userAnswer: string;
  correctAnswer: string;
}
