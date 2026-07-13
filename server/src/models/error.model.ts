/**
 * 错题本数据模型
 *
 * 封装 ErrorBook 表的 Prisma 操作，包括归集、查询、状态更新。
 * 对应 Prisma Schema: model ErrorBook
 */

import prisma from './prisma.js';
import type { Prisma, ErrorStatus } from '@prisma/client';

// ============================================
// 类型定义
// ============================================

export interface UpsertErrorInput {
  userId: string;
  questionId: string;
  knowledgeArea: string;
}

export interface ErrorBookOverview {
  total: number;
  active: number;
  mastered: number;
  todayNew: number;
  recentAccuracy: number;
}

export interface ErrorDistributionItem {
  area: string;
  count: number;
  color: string;
}

// ============================================
// ErrorModel
// ============================================

export class ErrorModel {
  /** 错题归集：答错时 upsert，存在则增加 wrongCount */
  static async recordWrong(input: UpsertErrorInput) {
    return prisma.errorBook.upsert({
      where: {
        userId_questionId: {
          userId: input.userId,
          questionId: input.questionId,
        },
      },
      create: {
        userId: input.userId,
        questionId: input.questionId,
        knowledgeArea: input.knowledgeArea,
        status: 'ACTIVE',
      },
      update: {
        wrongCount: { increment: 1 },
        status: 'ACTIVE',
        lastReviewedAt: new Date(),
      },
    });
  }

  /** 连续正确处理：答题正确时更新错题本 */
  static async recordCorrect(userId: string, questionId: string) {
    const existing = await prisma.errorBook.findUnique({
      where: { userId_questionId: { userId, questionId } },
    });
    if (!existing || existing.status === 'MASTERED') return;

    const newCorrectCount = existing.correctCount + 1;

    if (newCorrectCount >= 2) {
      // 连续答对 2 次，标记为已掌握
      return prisma.errorBook.update({
        where: { id: existing.id },
        data: {
          correctCount: newCorrectCount,
          status: 'MASTERED',
          lastReviewedAt: new Date(),
        },
      });
    }

    return prisma.errorBook.update({
      where: { id: existing.id },
      data: {
        correctCount: newCorrectCount,
        lastReviewedAt: new Date(),
      },
    });
  }

  /** 获取用户错题本概览统计 */
  static async getOverview(userId: string): Promise<ErrorBookOverview> {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [total, active, mastered, todayNew] = await Promise.all([
      prisma.errorBook.count({ where: { userId } }),
      prisma.errorBook.count({ where: { userId, status: 'ACTIVE' } }),
      prisma.errorBook.count({ where: { userId, status: 'MASTERED' } }),
      prisma.errorBook.count({
        where: { userId, createdAt: { gte: todayStart } },
      }),
    ]);

    // 最近 10 次答题正确率
    const recentAnswers = await prisma.userAnswer.findMany({
      where: { userId },
      select: { isCorrect: true },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    const recentAccuracy = recentAnswers.length > 0
      ? Math.round(
          (recentAnswers.filter(a => a.isCorrect).length / recentAnswers.length) * 100,
        )
      : 0;

    return { total, active, mastered, todayNew, recentAccuracy };
  }

  /** 按知识领域分组获取错题分布 */
  static async getDistribution(userId: string): Promise<ErrorDistributionItem[]> {
    const groups = await prisma.errorBook.groupBy({
      by: ['knowledgeArea'],
      where: { userId, status: 'ACTIVE' },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
    });

    return groups.map(g => ({
      area: g.knowledgeArea,
      count: g._count.id,
      color: AREA_COLORS[g.knowledgeArea] ?? '#888888',
    }));
  }

  /** 查询用户的错题列表（分页，可筛选状态和领域） */
  static async findByUser(
    userId: string,
    options: {
      status?: ErrorStatus | 'ALL';
      knowledgeArea?: string;
      page?: number;
      limit?: number;
    } = {},
  ) {
    const { status = 'ACTIVE', knowledgeArea, page = 1, limit = 20 } = options;

    const where: Prisma.ErrorBookWhereInput = { userId };
    if (status !== 'ALL') where.status = status;
    if (knowledgeArea) where.knowledgeArea = knowledgeArea;

    const [list, total] = await Promise.all([
      prisma.errorBook.findMany({
        where,
        include: {
          question: {
            select: {
              id: true,
              content: true,
              answer: true,
              difficulty: true,
              knowledgeArea: true,
              year: true,
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { lastReviewedAt: { sort: 'desc', nulls: 'first' } },
      }),
      prisma.errorBook.count({ where }),
    ]);

    return { list, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  /** 按知识领域分组获取错题列表（用于手风琴折叠展示） */
  static async findByUserGrouped(
    userId: string,
    status: ErrorStatus | 'ALL' = 'ACTIVE',
  ) {
    const where: Prisma.ErrorBookWhereInput = { userId };
    if (status !== 'ALL') where.status = status;

    const groupsRaw = await prisma.errorBook.groupBy({
      by: ['knowledgeArea'],
      where,
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
    });

    const groups = await Promise.all(
      groupsRaw.map(async group => {
        const items = await prisma.errorBook.findMany({
          where: { userId, knowledgeArea: group.knowledgeArea, ...where },
          include: {
            question: {
              select: {
                id: true,
                content: true,
                answer: true,
                difficulty: true,
                knowledgeArea: true,
              },
            },
          },
          orderBy: { lastReviewedAt: { sort: 'desc', nulls: 'first' } },
        });

        return {
          areaName: group.knowledgeArea,
          areaColor: AREA_COLORS[group.knowledgeArea] ?? '#888888',
          areaId: group.knowledgeArea,
          totalCount: group._count.id,
          activeCount: items.filter(i => i.status === 'ACTIVE').length,
          masteredCount: items.filter(i => i.status === 'MASTERED').length,
          items,
        };
      }),
    );

    return groups;
  }

  /** 标记错题为已掌握 */
  static async markAsMastered(userId: string, errorId: string) {
    const error = await prisma.errorBook.findFirst({
      where: { id: errorId, userId },
    });
    if (!error) throw new Error('错题记录不存在');

    return prisma.errorBook.update({
      where: { id: errorId },
      data: { status: 'MASTERED', lastReviewedAt: new Date() },
    });
  }

  /** 删除单条错题 */
  static async deleteById(userId: string, errorId: string) {
    const error = await prisma.errorBook.findFirst({
      where: { id: errorId, userId },
    });
    if (!error) throw new Error('错题记录不存在');

    return prisma.errorBook.delete({ where: { id: errorId } });
  }

  /** 清空已掌握的错题 */
  static async deleteMastered(userId: string) {
    return prisma.errorBook.deleteMany({
      where: { userId, status: 'MASTERED' },
    });
  }

  /** 判断某题是否在用户错题本中 */
  static async isInErrorBook(userId: string, questionId: string): Promise<boolean> {
    const count = await prisma.errorBook.count({
      where: { userId, questionId },
    });
    return count > 0;
  }
}

// ============================================
// 知识领域颜色映射（与 quiz.service 保持一致）
// ============================================

const AREA_COLORS: Record<string, string> = {
  '整合管理': '#006EFF',
  '范围管理': '#07C160',
  '进度管理': '#FA9D3B',
  '成本管理': '#FA5151',
  '质量管理': '#9B59B6',
  '资源管理': '#1ABC9C',
  '沟通管理': '#3498DB',
  '风险管理': '#E67E22',
  '采购管理': '#95A5A6',
  '干系人管理': '#E74C3C',
};

export default ErrorModel;
