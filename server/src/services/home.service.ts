/**
 * 首页数据聚合服务
 * 
 * 聚合多个维度的用户统计数据：
 * - 今日答题数 / 正确率
 * - 累计总题数
 * - 本周连续学习天数
 * - 三科入口状态（综合知识可用，案例/论文占位）
 * - 今日备考计划
 */
import { PrismaClient } from '@prisma/client';
import logger from '../lib/logger.js';

const prisma = new PrismaClient();

// ============================================
// 类型定义
// ============================================
export interface DashboardData {
  greeting: string;
  stats: {
    todayAnswered: number;
    todayAccuracy: number;
    totalAnswered: number;
    streakDays: number;
  };
  subjects: Array<{
    id: string;
    name: string;
    icon?: string;
    available: boolean;
    progress?: number;
    accuracy?: number;
    comingSoonText?: string;
  }>;
  recentActivity?: Array<{
    type: 'quiz' | 'error_review';
    knowledgeArea: string;
    timeAgo: string;
  }>;
}

// ============================================
// Home Service
// ============================================
export class HomeService {
  /**
   * 获取首页仪表盘数据
   */
  async getDashboard(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const [
      todayStats,
      totalStats,
      streakInfo,
      comprehensiveProgress,
      todayPlan,
    ] = await Promise.all([
      // 今日答题统计
      prisma.userAnswer.groupBy({
        by: ['isCorrect'],
        where: { userId, createdAt: { gte: today } },
        _count: true,
      }),

      // 累计统计
      prisma.userAnswer.count({ where: { userId } }),

      // 连续学习天数
      prisma.$queryRaw`
        SELECT COUNT(DISTINCT DATE(createdAt)) as active_days
        FROM useranswer
        WHERE userId = ${userId} AND createdAt >= ${weekAgo}
      ` as any,

      // 综合知识进度
      prisma.userAnswer.findMany({
        where: {
          userId,
          question: { subject: 'COMPREHENSIVE' },
          createdAt: { gte: weekAgo },
        },
        select: { isCorrect: true },
      }),

      // 今日备考计划
      prisma.studyPlan.findFirst({
        where: { userId, date: { gte: today, lt: new Date(today.getTime() + 86400000) } },
        include: { tasks: { orderBy: { order: 'asc' } } },
        orderBy: { date: 'desc' },
      }),
    ]);

    // 处理今日统计
    const todayTotal = todayStats.reduce((s, g) => s + g._count, 0);
    const todayCorrect = todayStats.filter(g => g.isCorrect).reduce((s, g) => s + g._count, 0);

    // 处理综合知识进度
    const compTotal = comprehensiveProgress.length;
    const compCorrect = comprehensiveProgress.filter(a => a.isCorrect).length;

    const data: DashboardData = {
      greeting: this.getGreeting(),
      stats: {
        todayAnswered: todayTotal,
        todayAccuracy: todayTotal > 0 ? Math.round((todayCorrect / todayTotal) * 100) : 0,
        totalAnswered: totalStats,
        streakDays: (Array.isArray(streakInfo) && streakInfo[0])
          ? Number(streakInfo[0].active_days || 0)
          : 0,
      },
      subjects: [
        {
          id: 'COMPREHENSIVE',
          name: '综合知识',
          icon: '📖',
          available: true,
          progress: compTotal > 0 ? Math.round((compTotal / 400) * 100) : 0,
          accuracy: compTotal > 0 ? Math.round((compCorrect / compTotal) * 100) : 0,
        },
        {
          id: 'CASE_ANALYSIS',
          name: '案例分析',
          icon: '📋',
          available: false,
          comingSoonText: '即将上线',
        },
        {
          id: 'ESSAY',
          name: '论文写作',
          icon: '✍️',
          available: false,
          comingSoonText: '即将上线',
        },
      ],
    };

    return {
      ...data,
      todayPlan: todayPlan || null,
    };
  }

  // ============================================
  // 私有方法
  // ============================================
  private getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 6) return '夜深了';
    if (hour < 9) return '早上好';
    if (hour < 12) return '上午好';
    if (hour < 14) return '中午好';
    if (hour < 18) return '下午好';
    if (hour < 22) return '晚上好';
    return '夜深了';
  }
}

export const homeService = new HomeService();
