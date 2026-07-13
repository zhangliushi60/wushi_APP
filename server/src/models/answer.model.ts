/**
 * 答题记录数据模型
 *
 * 封装 UserAnswer 表的 Prisma 操作。
 * 对应 Prisma Schema: model UserAnswer
 */

import prisma from './prisma.js';
import type { Prisma, AnswerSource } from '@prisma/client';

// ============================================
// 类型定义
// ============================================

export interface CreateAnswerInput {
  userId: string;
  questionId: string;
  userAnswer: string;
  isCorrect: boolean;
  durationSec?: number;
  source?: AnswerSource;
}

export interface AnswerStats {
  total: number;
  correct: number;
  wrong: number;
  accuracy: number;
}

// ============================================
// AnswerModel
// ============================================

export class AnswerModel {
  /** 创建答题记录 */
  static async create(input: CreateAnswerInput) {
    return prisma.userAnswer.create({
      data: {
        userId: input.userId,
        questionId: input.questionId,
        userAnswer: input.userAnswer,
        isCorrect: input.isCorrect,
        durationSec: input.durationSec ?? 0,
        source: input.source ?? 'PRACTICE',
      },
    });
  }

  /** 查询用户对某题的答题记录（最新优先） */
  static async findByUserAndQuestion(userId: string, questionId: string) {
    return prisma.userAnswer.findMany({
      where: { userId, questionId },
      orderBy: { createdAt: 'desc' },
    });
  }

  /** 查询用户对某题的最新一条答题记录 */
  static async findLatestByUserAndQuestion(userId: string, questionId: string) {
    return prisma.userAnswer.findFirst({
      where: { userId, questionId },
      orderBy: { createdAt: 'desc' },
    });
  }

  /** 查询用户的答题列表（分页） */
  static async findByUser(
    userId: string,
    options: {
      page?: number;
      limit?: number;
      isCorrect?: boolean;
      source?: AnswerSource;
      knowledgeArea?: string;
      startDate?: Date;
      endDate?: Date;
    } = {},
  ) {
    const { page = 1, limit = 20, isCorrect, source, knowledgeArea, startDate, endDate } = options;

    const where: Prisma.UserAnswerWhereInput = { userId };
    if (isCorrect !== undefined) where.isCorrect = isCorrect;
    if (source) where.source = source;
    if (knowledgeArea) where.question = { knowledgeArea };
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }

    const [list, total] = await Promise.all([
      prisma.userAnswer.findMany({
        where,
        include: {
          question: {
            select: {
              id: true,
              knowledgeArea: true,
              difficulty: true,
              content: true,
              answer: true,
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.userAnswer.count({ where }),
    ]);

    return { list, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  /** 获取用户答题统计（全部/今日） */
  static async getStats(userId: string): Promise<{
    allTime: AnswerStats;
    today: AnswerStats;
  }> {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [allTime, today] = await Promise.all([
      this.calcStats({ userId }),
      this.calcStats({ userId, createdAt: { gte: todayStart } }),
    ]);

    return { allTime, today };
  }

  /** 按正确性分组统计用户答题数 */
  static async groupByCorrectness(userId: string, extraWhere: Prisma.UserAnswerWhereInput = {}) {
    return prisma.userAnswer.groupBy({
      by: ['isCorrect'],
      where: { userId, ...extraWhere },
      _count: true,
    });
  }

  /** 查询用户已答过的题目 ID 列表 */
  static async getAnsweredQuestionIds(userId: string, questionIds: string[]) {
    const answers = await prisma.userAnswer.findMany({
      where: {
        userId,
        questionId: { in: questionIds },
      },
      select: { questionId: true, isCorrect: true, userAnswer: true },
    });
    return new Map(answers.map(a => [a.questionId, {
      isCorrect: a.isCorrect,
      userAnswer: a.userAnswer,
    }]));
  }

  /** 获取用户连续学习天数 */
  static async getStreakDays(userId: string): Promise<number> {
    const days = await prisma.userAnswer.findMany({
      where: { userId },
      select: { createdAt: true },
      orderBy: { createdAt: 'desc' },
      distinct: ['createdAt'],
    });

    if (days.length === 0) return 0;

    const dateSet = new Set(
      days.map(d => {
        const dt = new Date(d.createdAt);
        return `${dt.getFullYear()}-${dt.getMonth()}-${dt.getDate()}`;
      }),
    );

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < 365; i++) {
      const check = new Date(today);
      check.setDate(check.getDate() - i);
      const key = `${check.getFullYear()}-${check.getMonth()}-${check.getDate()}`;
      if (dateSet.has(key)) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }

    return streak;
  }

  // ============================================
  // 私有工具
  // ============================================

  private static async calcStats(where: Prisma.UserAnswerWhereInput): Promise<AnswerStats> {
    const [total, correct] = await Promise.all([
      prisma.userAnswer.count({ where }),
      prisma.userAnswer.count({ where: { ...where, isCorrect: true } }),
    ]);
    return {
      total,
      correct,
      wrong: total - correct,
      accuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
    };
  }
}

export default AnswerModel;
