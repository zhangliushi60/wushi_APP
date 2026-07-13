/**
 * AI解析缓存数据模型
 *
 * 封装 AiExplanation 表的 Prisma 操作，管理 AI 解析内容的缓存读写。
 * 对应 Prisma Schema: model AiExplanation
 */

import prisma from './prisma.js';

// ============================================
// 类型定义
// ============================================

export interface SaveExplanationInput {
  questionId: string;
  content: string;
  model: string;
  confidence?: number;
}

export interface ExplanationCache {
  id: string;
  questionId: string;
  content: string;
  model: string;
  confidence: number | null;
  cacheHitCount: number;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// ExplanationModel
// ============================================

export class ExplanationModel {
  /** 查询某题的 AI 解析缓存 */
  static async findByQuestionId(questionId: string): Promise<ExplanationCache | null> {
    return prisma.aiExplanation.findUnique({
      where: { questionId },
    });
  }

  /** 保存或更新 AI 解析缓存（每题仅保留最新一份） */
  static async upsert(input: SaveExplanationInput) {
    const existing = await prisma.aiExplanation.findUnique({
      where: { questionId: input.questionId },
    });

    if (existing) {
      return prisma.aiExplanation.update({
        where: { questionId: input.questionId },
        data: {
          content: input.content,
          model: input.model,
          confidence: input.confidence ?? existing.confidence,
          cacheHitCount: { increment: 1 },
        },
      });
    }

    return prisma.aiExplanation.create({
      data: {
        questionId: input.questionId,
        content: input.content,
        model: input.model,
        confidence: input.confidence ?? null,
        cacheHitCount: 1,
      },
    });
  }

  /** 增加缓存命中计数（读取缓存时调用） */
  static async incrementHitCount(questionId: string) {
    return prisma.aiExplanation.update({
      where: { questionId },
      data: { cacheHitCount: { increment: 1 } },
    });
  }

  /** 检查某题是否已有 AI 解析缓存 */
  static async exists(questionId: string): Promise<boolean> {
    const count = await prisma.aiExplanation.count({
      where: { questionId },
    });
    return count > 0;
  }

  /** 删除某题的 AI 解析缓存 */
  static async deleteByQuestionId(questionId: string) {
    return prisma.aiExplanation.deleteMany({
      where: { questionId },
    });
  }

  /** 获取缓存统计 */
  static async getStats(): Promise<{
    totalCached: number;
    totalHits: number;
    byModel: Array<{ model: string; count: number }>;
  }> {
    const [totalCached, hitsAgg, byModel] = await Promise.all([
      prisma.aiExplanation.count(),
      prisma.aiExplanation.aggregate({
        _sum: { cacheHitCount: true },
      }),
      prisma.aiExplanation.groupBy({
        by: ['model'],
        _count: { id: true },
      }),
    ]);

    return {
      totalCached,
      totalHits: hitsAgg._sum.cacheHitCount ?? 0,
      byModel: byModel.map(m => ({
        model: m.model,
        count: m._count.id,
      })),
    };
  }

  /** 按模型筛选缓存列表 */
  static async findByModel(model: string) {
    return prisma.aiExplanation.findMany({
      where: { model },
      orderBy: { cacheHitCount: 'desc' },
    });
  }
}

export default ExplanationModel;
