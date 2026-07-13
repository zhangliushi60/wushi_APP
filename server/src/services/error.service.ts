/**
 * 错题本服务层
 * 
 * 功能：
 * - 按知识领域分组聚合查询
 * - 连续答对2次自动标记已 mastered
 * - 删除/清空操作
 * - 统计概览
 */
import { PrismaClient } from '@prisma/client';
import logger from '../lib/logger';

const prisma = new PrismaClient();

export interface ErrorBookItem {
  id: string;
  questionId: string;
  knowledgeArea: string;
  questionPreview?: {
    id: string;
    content: string; // JSON字符串
    answer: string;
    difficulty: number;
    knowledgeArea: string;
  };
  wrongCount: number;
  correctCount: number;
  status: 'ACTIVE' | 'MASTERED';
  lastReviewedAt: Date | null;
  createdAt: Date;
}

export interface ErrorBookGroup {
  areaName: string;
  areaColor: string;
  areaId: string;
  totalCount: number;
  activeCount: number;
  masteredCount: number;
  items: ErrorBookItem[];
}

export class ErrorService {

  /**
   * 获取错题本概览统计
   */
  async getOverview(userId: string) {
    const [total, active, mastered, todayNew] = await Promise.all([
      prisma.errorBook.count({ where: { userId } }),
      prisma.errorBook.count({ where: { userId, status: 'ACTIVE' } }),
      prisma.errorBook.count({ where: { userId, status: 'MASTERED' } }),
      
      // 今日新增错题
      prisma.errorBook.count({
        where: {
          userId,
          createdAt: { gte: this.getTodayStart() },
        },
      }),
    ]);

    // 各领域分布
    const distribution = await prisma.errorBook.groupBy({
      by: ['knowledgeArea'],
      where: { userId },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
    });

    // 连续正确率（最近10次答题中的正确率）
    const recentAnswers = await prisma.userAnswer.findMany({
      where: { userId },
      select: { isCorrect: true },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    const recentAccuracy = recentAnswers.length > 0
      ? Math.round(
          (recentAnswers.filter((a) => a.isCorrect).length / recentAnswers.length) * 100
        )
      : 0;

    return {
      total,
      active,
      mastered,
      todayNew,
      recentAccuracy,
      distribution: distribution.map((d) => ({
        area: d.knowledgeArea,
        count: d._count.id,
        color: this.getAreaColor(d.knowledgeArea),
      })),
    };
  }

  /**
   * 按领域分组获取错题列表（Accordion折叠结构）
   */
  async getGroupedList(
    userId: string,
    options: {
      status?: 'ACTIVE' | 'MASTERED' | 'ALL';
      areaFilter?: string;
      page?: number;
      pageSize?: number;
    } = {}
  ) {
    const { status = 'ACTIVE', areaFilter, page = 1, pageSize = 20 } = options;

    const whereClause: any = { userId };
    if (status !== 'ALL') {
      whereClause.status = status;
    }
    if (areaFilter) {
      whereClause.knowledgeArea = areaFilter;
    }

    // 聚合各领域分组信息
    const groupsRaw = await prisma.errorBook.groupBy({
      by: ['knowledgeArea'],
      where: { userId, ...(status !== 'ALL' ? { status } : {}) },
      _count: { id: true },
      _sum: { wrongCount: true, correctCount: true },
      orderBy: { _count: { id: 'desc' } },
    });

    const groups: ErrorBookGroup[] = [];

    // 对每个分组获取具体错题
    for (const group of groupsRaw) {
      // 分组内错题列表（带分页，但这里简化为全取用于前端折叠展示）
      const items = await prisma.errorBook.findMany({
        where: { userId, knowledgeArea: group.knowledgeArea, ...whereClause },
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

      groups.push({
        areaName: this.getAreaName(group.knowledgeArea),
        areaColor: this.getAreaColor(group.knowledgeArea),
        areaId: group.knowledgeArea,
        totalCount: group._count.id,
        activeCount: items.filter((i) => i.status === 'ACTIVE').length,
        masteredCount: items.filter((i) => i.status === 'MASTERED').length,
        items: items.map((item) => ({
          id: item.id,
          questionId: item.questionId,
          knowledgeArea: item.knowledgeArea,
          questionPreview: item.question,
          wrongCount: item.wrongCount,
          correctCount: item.correctCount,
          status: item.status,
          lastReviewedAt: item.lastReviewedAt,
          createdAt: item.createdAt,
        })),
      });
    }

    return {
      groups,
      summary: {
        totalGroups: groups.length,
        totalItems: groups.reduce((s, g) => s + g.totalCount, 0),
      },
    };
  }

  /**
   * 标记错题为已掌握
   */
  async markAsMastered(userId: string, errorId: string) {
    const error = await prisma.errorBook.findFirst({
      where: { id: errorId, userId },
    });

    if (!error) {
      throw new Error('错题记录不存在');
    }

    return prisma.errorBook.update({
      where: { id: errorId },
      data: { status: 'MASTERED', lastReviewedAt: new Date() },
    });
  }

  /**
   * 删除单条错题
   */
  async deleteError(userId: string, errorId: string) {
    const error = await prisma.errorBook.findFirst({
      where: { id: errorId, userId },
    });

    if (!error) {
      throw new Error('错题记录不存在');
    }

    await prisma.errorBook.delete({ where: { id: errorId } });

    logger.info('删除错题', { userId, errorId });
    return { success: true };
  }

  /**
   * 清空所有已掌握的错题
   */
  async clearMasteredErrors(userId: string) {
    const result = await prisma.errorBook.deleteMany({
      where: { userId, status: 'MASTERED' },
    });

    logger.info('清空已掌握错题', { userId, count: result.count });
    return { deletedCount: result.count };
  }

  // ========== 私有工具方法 ==========

  private getTodayStart(): Date {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  }

  private getAreaName(area: string): string {
    const map: Record<string, string> = {
      INTEGRATION: '整合管理',
      SCOPE: '范围管理',
      SCHEDULE: '进度管理',
      COST: '成本管理',
      QUALITY: '质量管理',
      RESOURCE: '资源管理',
      COMMUNICATION: '沟通管理',
      RISK: '风险管理',
      PROCUREMENT: '采购管理',
      STAKEHOLDER: '干系人管理',
    };
    return map[area] || area;
  }

  private getAreaColor(area: string): string {
    const map: Record<string, string> = {
      INTEGRATION: '#006EFF',
      SCOPE: '#07C160',
      SCHEDULE: '#FA9D3B',
      COST: '#FA5151',
      QUALITY: '#9B59B6',
      RESOURCE: '#1ABC9C',
      COMMUNICATION: '#3498DB',
      RISK: '#E67E22',
      PROCUREMENT: '#95A5A6',
      STAKEHOLDER: '#E74C3C',
    };
    return map[area] || '#888888';
  }
}

export default new ErrorService();
