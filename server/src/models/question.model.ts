/**
 * 题目数据模型
 *
 * 封装 Question 表的 Prisma 操作，提供分页、筛选、统计方法。
 * 对应 Prisma Schema: model Question
 */

import prisma from './prisma.js';
import type { Prisma, Subject, QuestionType } from '@prisma/client';

// ============================================
// 类型定义
// ============================================

export interface QuestionFilters {
  knowledgeArea?: string;
  difficulty?: number;
  subject?: Subject;
  type?: QuestionType;
  year?: number;
  tags?: string;
}

export interface QuestionPagination {
  page: number;
  limit: number;
  skip: number;
}

export interface QuestionListResult {
  list: Awaited<ReturnType<typeof prisma.question.findMany>>;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ============================================
// QuestionModel
// ============================================

export class QuestionModel {
  /** 通过 ID 查找题目 */
  static async findById(id: string) {
    return prisma.question.findUnique({
      where: { id },
      include: {
        aiExplanations: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });
  }

  /** 分页查询题目列表 */
  static async findMany(
    filters: QuestionFilters = {},
    pagination: Partial<QuestionPagination> = {},
    select?: Prisma.QuestionSelect,
  ): Promise<QuestionListResult> {
    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;

    const where: Prisma.QuestionWhereInput = {};
    if (filters.knowledgeArea) where.knowledgeArea = filters.knowledgeArea;
    if (filters.difficulty) where.difficulty = filters.difficulty;
    if (filters.subject) where.subject = filters.subject;
    if (filters.type) where.type = filters.type;
    if (filters.year) where.year = filters.year;
    if (filters.tags) where.tags = { contains: filters.tags };

    const [list, total] = await Promise.all([
      prisma.question.findMany({
        where,
        select,
        skip,
        take: limit,
        orderBy: [{ chapterOrder: 'asc' }, { year: 'desc' }],
      }),
      prisma.question.count({ where }),
    ]);

    return {
      list,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /** 统计题目数量（可按条件筛选） */
  static async count(where?: Prisma.QuestionWhereInput): Promise<number> {
    return prisma.question.count({ where });
  }

  /** 按知识领域分组统计题目数 */
  static async countByKnowledgeArea(subject?: Subject) {
    const where: Prisma.QuestionWhereInput = {};
    if (subject) where.subject = subject;

    const groups = await prisma.question.groupBy({
      by: ['knowledgeArea'],
      where,
      _count: { id: true },
    });

    return groups.map(g => ({
      knowledgeArea: g.knowledgeArea,
      count: g._count.id,
    }));
  }

  /** 批量获取指定 ID 的题目 */
  static async findByIds(ids: string[]) {
    return prisma.question.findMany({
      where: { id: { in: ids } },
    });
  }

  /** 查询题目的正确答案（仅返回答案，不返回完整题目） */
  static async getAnswer(questionId: string): Promise<string | null> {
    const q = await prisma.question.findUnique({
      where: { id: questionId },
      select: { answer: true },
    });
    return q?.answer ?? null;
  }

  /** 获取所有不重复的考试年份，按降序排列 */
  static async getDistinctYears(): Promise<number[]> {
    const result = await prisma.question.findMany({
      where: { year: { not: null } },
      select: { year: true },
      distinct: ['year'],
      orderBy: { year: 'desc' },
    });
    return result.map(r => r.year);
  }
}

export default QuestionModel;
