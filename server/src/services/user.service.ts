/**
 * 用户服务层
 * 
 * 功能：
 * 1. 获取用户信息（含会员状态计算）
 * 2. 更新用户信息（昵称、头像）
 * 3. 获取学习统计数据
 */
import { PrismaClient } from '@prisma/client';
import logger from '../lib/logger.js';

const prisma = new PrismaClient();

// ============================================
// 类型定义
// ============================================
export interface UserProfile {
  id: string;
  phone: string;
  nickname: string;
  avatar: string | null;
  memberType: string;
  memberExpireAt: string | null;
  trialStartedAt: string | null;
  createdAt: string;
  trialDaysRemaining: number | undefined;
  isMember: boolean;
}

export interface UpdateProfileInput {
  nickname?: string;
  avatar?: string;
}

export interface UserStats {
  totalAnswers: number;
  correctAnswers: number;
  accuracy: number;
  activeErrorCount: number;
  masteredCount: number;
}

// ============================================
// User Service
// ============================================
export class UserService {
  /**
   * 获取当前用户信息
   */
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return null;

    return this.buildUserProfile(user);
  }

  /**
   * 更新用户信息（昵称、头像）
   */
  async updateProfile(userId: string, data: UpdateProfileInput) {
    const updateData: Record<string, string> = {};
    if (data.nickname) updateData.nickname = data.nickname;
    if (data.avatar) updateData.avatar = data.avatar;

    if (Object.keys(updateData).length === 0) {
      throw new Error('至少需要修改一项');
    }

    const user = await prisma.user.update({ where: { id: userId }, data: updateData });

    logger.info(`用户信息更新: ${user.phone}`);

    return this.buildUserProfile(user);
  }

  /**
   * 获取用户学习统计数据
   */
  async getStats(userId: string): Promise<UserStats> {
    const [totalAnswers, correctAnswers, errorBookCount, masteredCount] = await Promise.all([
      prisma.userAnswer.count({ where: { userId } }),
      prisma.userAnswer.count({ where: { userId, isCorrect: true } }),
      prisma.errorBook.count({ where: { userId, status: 'ACTIVE' } }),
      prisma.errorBook.count({ where: { userId, status: 'MASTERED' } }),
    ]);

    const accuracy = totalAnswers > 0 ? Math.round((correctAnswers / totalAnswers) * 100) : 0;

    return { totalAnswers, correctAnswers, accuracy, activeErrorCount: errorBookCount, masteredCount };
  }

  // ============================================
  // 私有方法
  // ============================================
  private buildUserProfile(user: {
    id: string;
    phone: string;
    nickname: string | null;
    avatar: string | null;
    memberType: string;
    memberExpireAt: Date | null;
    trialStartedAt: Date | null;
    createdAt: Date;
  }): UserProfile {
    const now = new Date();

    const isMember =
      user.memberType === 'PAID' ||
      (user.memberType === 'TRIAL' && user.memberExpireAt && user.memberExpireAt > now);

    let trialDaysRemaining: number | undefined;
    if (user.memberType === 'TRIAL' && user.memberExpireAt && user.memberExpireAt > now) {
      trialDaysRemaining = Math.ceil(
        (user.memberExpireAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );
    } else if (user.memberType === 'TRIAL' && (!user.memberExpireAt || user.memberExpireAt <= now)) {
      trialDaysRemaining = 0;
    }

    return {
      id: user.id,
      phone: user.phone,
      nickname: user.nickname || '备考同学',
      avatar: user.avatar,
      memberType: user.memberType,
      memberExpireAt: user.memberExpireAt?.toISOString() || null,
      trialStartedAt: user.trialStartedAt?.toISOString() || null,
      createdAt: user.createdAt.toISOString(),
      trialDaysRemaining,
      isMember,
    };
  }
}

export const userService = new UserService();
