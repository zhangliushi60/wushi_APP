/**
 * 答题服务层
 *
 * 核心功能：
 * 1. 章节列表（十大知识领域 + 用户进度统计）
 * 2. 题目列表（分页 + 按章节/难度筛选）
 * 3. 单题提交（判分 + 错题归集）
 * 4. 批量提交（交卷场景）
 * 5. 章节统计
 */
import { PrismaClient } from '@prisma/client';
import logger from '../lib/logger.js';

const prisma = new PrismaClient();

// 十大知识领域
export const KNOWLEDGE_AREAS = [
  '整合管理', '范围管理', '进度管理', '成本管理', '质量管理',
  '资源管理', '沟通管理', '风险管理', '采购管理', '干系人管理'
] as const;

// 领域颜色映射
const AREA_COLORS = [
  '#006EFF', '#07C160', '#FA9D3B', '#FA5151', '#9B59B6',
  '#1ABC9C', '#3498DB', '#E67E22', '#95A5A6', '#E74C3C'
];

// ============================================
// 类型定义
// ============================================
export interface ChapterInfo {
  id: string;
  name: string;
  color: string;
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  accuracy: number;
  progress: number;
}

export interface QuizPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface SubmitResult {
  isCorrect: boolean;
  correctAnswer: string;
  userAnswer: string;
  durationSec: number;
}

export interface BatchSubmitSummary {
  totalCount: number;
  successCount: number;
  correctCount: number;
  wrongCount: number;
  accuracy: number;
}

// ============================================
// Quiz Service
// ============================================
export class QuizService {
  /**
   * 获取章节列表（十大知识领域 + 用户进度）
   */
  async getChapters(userId: string) {
    const chaptersPromise = KNOWLEDGE_AREAS.map(async (area) => {
      const [totalStats, userProgress] = await Promise.all([
        prisma.question.count({
          where: { knowledgeArea: area, subject: 'COMPREHENSIVE' },
        }),
        prisma.userAnswer.groupBy({
          by: ['isCorrect'],
          where: {
            userId,
            question: { knowledgeArea: area, subject: 'COMPREHENSIVE' },
          },
          _count: true,
        }),
      ]);

      const answeredCount = userProgress.reduce((sum, g) => sum + g._count, 0);
      const correctCount = userProgress.filter(g => g.isCorrect).reduce((sum, g) => sum + g._count, 0);

      return {
        id: area,
        name: area,
        color: AREA_COLORS[KNOWLEDGE_AREAS.indexOf(area as typeof KNOWLEDGE_AREAS[number])] || '#888888',
        totalQuestions: totalStats,
        answeredCount,
        correctCount,
        accuracy: answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0,
        progress: totalStats > 0 ? Math.round((answeredCount / totalStats) * 100) : 0,
      };
    });

    const chapters = await Promise.all(chaptersPromise);

    const totalAll = chapters.reduce((s, c) => s + c.totalQuestions, 0);
    const answeredAll = chapters.reduce((s, c) => s + c.answeredCount, 0);
    const correctAll = chapters.reduce((s, c) => s + c.correctCount, 0);

    return {
      summary: {
        totalQuestions: totalAll,
        answeredCount: answeredAll,
        correctCount: correctAll,
        overallAccuracy: answeredAll > 0 ? Math.round((correctAll / answeredAll) * 100) : 0,
        overallProgress: totalAll > 0 ? Math.round((answeredAll / totalAll) * 100) : 0,
      },
      chapters,
    };
  }

  /**
   * 获取题目列表（分页 + 筛选）
   */
  async getQuestions(userId: string, filters: {
    chapterId?: string;
    page?: number;
    limit?: number;
    difficulty?: number;
  }) {
    const { chapterId, page = 1, limit = 20, difficulty } = filters;
    const skip = (page - 1) * limit;
    const take = limit;

    const where: any = { subject: 'COMPREHENSIVE' };
    if (chapterId && KNOWLEDGE_AREAS.includes(chapterId as typeof KNOWLEDGE_AREAS[number])) {
      where.knowledgeArea = chapterId;
    }
    if (difficulty) {
      where.difficulty = difficulty;
    }

    const [questions, total] = await Promise.all([
      prisma.question.findMany({
        where,
        select: {
          id: true,
          subject: true,
          knowledgeArea: true,
          difficulty: true,
          type: true,
          year: true,
          chapterOrder: true,
          content: true,
          answer: true,
        },
        skip,
        take,
        orderBy: [{ chapterOrder: 'asc' }, { year: 'desc' }],
      }),
      prisma.question.count({ where }),
    ]);

    // 附加用户答题记录
    if (userId && questions.length > 0) {
      const questionIds = questions.map(q => q.id);
      const answers = await prisma.userAnswer.findMany({
        where: { userId, questionId: { in: questionIds } },
        select: { questionId: true, isCorrect: true, userAnswer: true },
      });
      const answerMap = new Map(answers.map(a => [a.questionId, a]));

      for (const question of questions) {
        const answer = answerMap.get(question.id);
        (question as any).userStatus = answer
          ? { isCorrect: answer.isCorrect, userAnswer: answer.userAnswer }
          : null;
      }
    }

    return {
      list: questions,
      pagination: { page, limit: take, total, totalPages: Math.ceil(total / take) } as QuizPagination,
    };
  }

  /**
   * 获取单题详情
   */
  async getQuestionDetail(userId: string, questionId: string) {
    const question = await prisma.question.findUnique({ where: { id: questionId } });
    if (!question) return null;

    let userHistory = null;
    if (userId) {
      userHistory = await prisma.userAnswer.findFirst({
        where: { userId, questionId },
        select: { isCorrect: true, userAnswer: true, durationSec: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
      });
    }

    return { ...question, userHistory };
  }

  /**
   * 提交单题答案（核心业务逻辑）
   * 流程：校验 → 判分 → 写记录 → 错题归集 → 返回解析
   */
  async submitAnswer(
    userId: string,
    questionId: string,
    answer: string,
    durationSec: number = 0,
    source: string = 'practice'
  ) {
    const question = await prisma.question.findUnique({ where: { id: questionId } });
    if (!question) throw new Error('题目不存在');

    const isCorrect = answer === question.answer;
    const answerSource = source === 'error_review' ? 'ERROR_REVIEW' : 'PRACTICE';

    // 并行：写入答题记录 + 错题归集
    await Promise.all([
      prisma.userAnswer.create({
        data: { userId, questionId, userAnswer: answer, isCorrect, durationSec, source: answerSource as any },
      }),
      ...(!isCorrect ? [this.upsertErrorBook(userId, questionId, question.knowledgeArea)] : []),
      ...(isCorrect ? [this.updateErrorBookOnCorrect(userId, questionId)] : []),
    ]);

    const basicExplanation = this.extractBasicExplanation(question);
    const hasAIExplanation = await this.checkAIExplanationExists(questionId);

    logger.info('答案提交', { userId, questionId, answer, isCorrect, durationSec });

    return {
      result: { isCorrect, correctAnswer: question.answer, userAnswer: answer, durationSec } as SubmitResult,
      explanation: basicExplanation,
      hasAIExplanation,
    };
  }

  /**
   * 批量提交答案（交卷场景）
   */
  async submitBatchAnswers(
    userId: string,
    answers: Array<{ questionId: string; answer: string; durationSec?: number }>
  ) {
    const results = await Promise.all(
      answers.map(async ({ questionId, answer, durationSec }) => {
        try {
          const question = await prisma.question.findUnique({ where: { id: questionId } });
          if (!question) return { questionId, error: '题目不存在' };

          const isCorrect = answer === question.answer;

          await Promise.all([
            prisma.userAnswer.create({
              data: { userId, questionId, userAnswer: answer, isCorrect, durationSec: durationSec || 0, source: 'PRACTICE' },
            }),
            ...(!isCorrect ? [this.upsertErrorBook(userId, questionId, question.knowledgeArea)] : []),
          ]);

          return { questionId, isCorrect, correctAnswer: question.answer };
        } catch (error) {
          logger.error('批量提交单题失败', { questionId, error });
          return { questionId, error: '处理失败' };
        }
      })
    );

    const successResults = results.filter(r => !r.error);
    const correctCount = successResults.filter((r: any) => r.isCorrect).length;

    return {
      summary: {
        totalCount: results.length,
        successCount: successResults.length,
        correctCount,
        wrongCount: successResults.length - correctCount,
        accuracy: successResults.length > 0 ? Math.round((correctCount / successResults.length) * 100) : 0,
      } as BatchSubmitSummary,
      details: results,
    };
  }

  /**
   * 获取章节练习统计
   */
  async getChapterStats(userId: string, chapterId: string) {
    const [totalQuestions, stats] = await Promise.all([
      prisma.question.count({ where: { knowledgeArea: chapterId, subject: 'COMPREHENSIVE' } }),
      prisma.userAnswer.groupBy({
        by: ['isCorrect'],
        where: { userId, question: { knowledgeArea: chapterId } },
        _count: true,
      }),
    ]);

    const answeredCount = stats.reduce((sum, g) => sum + g._count, 0);
    const correctCount = stats.filter(g => g.isCorrect).reduce((sum, g) => sum + g._count, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayCount = await prisma.userAnswer.count({
      where: {
        userId,
        createdAt: { gte: today },
        question: { knowledgeArea: chapterId },
      },
    });

    return {
      chapterId,
      totalQuestions,
      answeredCount,
      correctCount,
      accuracy: answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0,
      progress: totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0,
      todayNew: todayCount,
    };
  }

  // ============================================
  // 私有方法
  // ============================================
  private extractBasicExplanation(question: any): any {
    try {
      const content = typeof question.content === 'string' ? JSON.parse(question.content) : question.content;
      return {
        correctAnswer: question.answer,
        points: content?.points || [],
        keyPoints: content?.keyPoints || [],
        knowledgeTags: content?.knowledgeTags || [],
      };
    } catch {
      return { correctAnswer: question.answer, points: [`正确答案是 ${question.answer}`], keyPoints: [], knowledgeTags: [] };
    }
  }

  private async checkAIExplanationExists(questionId: string): Promise<boolean> {
    const cache = await prisma.aiExplanation.findUnique({ where: { questionId }, select: { id: true } });
    return !!cache;
  }

  private async upsertErrorBook(userId: string, questionId: string, knowledgeArea: string): Promise<void> {
    await prisma.errorBook.upsert({
      where: { userId_questionId: { userId, questionId } },
      create: { userId, questionId, knowledgeArea, status: 'ACTIVE' },
      update: { wrongCount: { increment: 1 }, status: 'ACTIVE' },
    });
  }

  private async updateErrorBookOnCorrect(userId: string, questionId: string): Promise<void> {
    const existing = await prisma.errorBook.findUnique({ where: { userId_questionId: { userId, questionId } } });
    if (!existing || existing.status === 'MASTERED') return;

    const newCorrectCount = existing.correctCount + 1;

    if (newCorrectCount >= 2) {
      // 连续答对2次，标记为已掌握
      await prisma.errorBook.update({
        where: { id: existing.id },
        data: { correctCount: newCorrectCount, status: 'MASTERED', lastReviewedAt: new Date() },
      });
    } else {
      await prisma.errorBook.update({
        where: { id: existing.id },
        data: { correctCount: newCorrectCount, lastReviewedAt: new Date() },
      });
    }
  }
}

export const quizService = new QuizService();
