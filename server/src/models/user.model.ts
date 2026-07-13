/**
 * 用户数据模型
 *
 * 封装 User 表的 Prisma 操作，提供类型安全的 CRUD 方法。
 * 对应 Prisma Schema: model User
 */

import prisma from './prisma.js';
import type { MemberType } from '@prisma/client';

// ============================================
// 类型定义
// ============================================

export interface CreateUserInput {
  phone: string;
  nickname?: string;
  avatar?: string;
}

export interface UpdateUserInput {
  nickname?: string;
  avatar?: string;
}

export interface UpdateMemberInput {
  memberType: MemberType;
  memberExpireAt?: Date | null;
  trialStartedAt?: Date | null;
}

// ============================================
// UserModel
// ============================================

export class UserModel {
  /** 通过手机号查找用户 */
  static async findByPhone(phone: string) {
    return prisma.user.findUnique({ where: { phone } });
  }

  /** 通过 ID 查找用户 */
  static async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      include: {
        preferences: true,
      },
    });
  }

  /** 创建新用户 */
  static async create(input: CreateUserInput) {
    return prisma.user.create({
      data: {
        phone: input.phone,
        nickname: input.nickname ?? `备考同学${input.phone.slice(-4)}`,
        avatar: input.avatar ?? null,
        memberType: 'FREE',
      },
    });
  }

  /** 查找或创建用户（手机号登录场景） */
  static async findOrCreateByPhone(phone: string): Promise<{
    user: Awaited<ReturnType<typeof prisma.user.findUnique>>;
    isNew: boolean;
  }> {
    const existing = await prisma.user.findUnique({ where: { phone } });
    if (existing) {
      return { user: existing, isNew: false };
    }

    const user = await prisma.user.create({
      data: {
        phone,
        nickname: `备考同学${phone.slice(-4)}`,
        memberType: 'FREE',
      },
    });

    return { user, isNew: true };
  }

  /** 更新用户基本信息 */
  static async update(id: string, input: UpdateUserInput) {
    return prisma.user.update({
      where: { id },
      data: input,
    });
  }

  /** 更新会员状态 */
  static async updateMemberStatus(id: string, input: UpdateMemberInput) {
    return prisma.user.update({
      where: { id },
      data: {
        memberType: input.memberType,
        memberExpireAt: input.memberExpireAt,
        trialStartedAt: input.trialStartedAt,
      },
    });
  }

  /** 降级过期会员为 FREE */
  static async demoteExpiredMembers() {
    const now = new Date();
    return prisma.user.updateMany({
      where: {
        memberType: { in: ['TRIAL', 'PAID'] },
        memberExpireAt: { lt: now },
      },
      data: {
        memberType: 'FREE',
        memberExpireAt: null,
      },
    });
  }

  /** 检查手机号是否已注册 */
  static async phoneExists(phone: string): Promise<boolean> {
    const count = await prisma.user.count({ where: { phone } });
    return count > 0;
  }

  /** 统计用户总数 */
  static async count(): Promise<number> {
    return prisma.user.count();
  }
}

export default UserModel;
