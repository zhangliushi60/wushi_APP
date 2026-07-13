import { PrismaClient } from '@prisma/client';
import { jwtUtils, TokenPair } from '../lib/jwt.js';
import { SmsService } from '../lib/sms.js';
import { smsConfig } from '../config/index.js';
import logger from '../lib/logger.js';

const prisma = new PrismaClient();

// ============================================
// 验证码存储（开发环境用内存Map，生产应换Redis）
// ============================================
interface CodeEntry {
  code: string;
  expiresAt: number;
  attempts: number;
}

class VerificationCodeStore {
  private store = new Map<string, CodeEntry>();
  private readonly MAX_ATTEMPTS = 5;

  /** 生成并存储验证码 */
  generate(phone: string): string {
    const code = SmsService.generateCode();
    this.store.set(phone, {
      code,
      expiresAt: Date.now() + smsConfig.codeExpireMinutes * 60 * 1000,
      attempts: 0,
    });
    logger.info(`[验证码] 为 ${phone} 生成验证码: ${code}`);
    return code;
  }

  /** 验证验证码，返回 null=成功, string=错误信息 */
  verify(phone: string, code: string): string | null {
    const entry = this.store.get(phone);
    
    if (!entry) {
      return '请先获取验证码';
    }

    // 检查过期
    if (Date.now() > entry.expiresAt) {
      this.store.delete(phone);
      return '验证码已过期，请重新获取';
    }

    // 检查尝试次数
    if (entry.attempts >= this.MAX_ATTEMPTS) {
      this.store.delete(phone);
      return '验证码尝试次数过多，请重新获取';
    }

    entry.attempts++;

    // 比对验证码
    if (entry.code !== code) {
      return '验证码错误';
    }

    // 验证成功，删除已使用的验证码
    this.store.delete(phone);
    return null;
  }

  /** 清理过期验证码（可定时调用） */
  cleanup(): void {
    const now = Date.now();
    for (const [phone, entry] of this.store.entries()) {
      if (now > entry.expiresAt) {
        this.store.delete(phone);
      }
    }
  }
}

// ============================================
// Auth Service
// ============================================
export class AuthService {
  private smsService = new SmsService();
  private codeStore = new VerificationCodeStore();

  /**
   * 发送手机验证码
   */
  async sendVerificationCode(phone: string): Promise<{ success: boolean; message: string; devCode?: string }> {
    // 校验手机号格式（中国大陆11位）
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      return { success: false, message: '请输入正确的手机号' };
    }

    // 生成验证码
    const code = this.codeStore.generate(phone);

    // 发送短信
    const result = await this.smsService.sendVerificationCode(phone, code);

    if (!result.success) {
      logger.error(`[认证] 短信发送失败: ${phone}`, new Error(result.message));
      return { success: false, message: '验证码发送失败，请稍后重试' };
    }

    logger.info(`[认证] 验证码已发送至 ${phone}`);
    return {
      success: true,
      message: '验证码已发送',
      // 开发环境返回验证码便于调试
      devCode: process.env.NODE_ENV === 'development' ? code : undefined,
    };
  }

  /**
   * 手机号+验证码登录（新用户自动注册）
   */
  async login(phone: string, code: string): Promise<{
    success: boolean;
    message: string;
    data?: {
      accessToken: string;
      refreshToken: string;
      user: any;
    };
  }> {
    // 校验手机号
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      return { success: false, message: '请输入正确的手机号' };
    }

    // 验证验证码
    const verifyError = this.codeStore.verify(phone, code);
    if (verifyError) {
      return { success: false, message: verifyError };
    }

    try {
      // 查找或创建用户
      let user = await prisma.user.findUnique({ where: { phone } });

      if (!user) {
        // 新用户自动注册
        user = await prisma.user.create({
          data: {
            phone,
            nickname: `备考同学${phone.slice(-4)}`,
            memberType: 'FREE',
          },
        });
        logger.info(`[认证] 新用户注册: ${phone} (id: ${user.id})`);
      } else {
        logger.info(`[认证] 用户登录: ${phone} (id: ${user.id})`);
      }

      // 生成Token对
      const tokens = jwtUtils.generateTokens({
        id: user.id,
        phone: user.phone,
        memberType: user.memberType,
        memberExpireAt: user.memberExpireAt,
      });

      // 构建用户信息响应
      const userProfile = this.buildUserProfile(user);

      return {
        success: true,
        message: '登录成功',
        data: {
          ...tokens,
          user: userProfile,
        },
      };
    } catch (error) {
      logger.error('[认证] 登录失败', error instanceof Error ? error : undefined);
      return { success: false, message: '登录失败，请稍后重试' };
    }
  }

  /**
   * 刷新Token
   */
  async refreshTokens(refreshToken: string): Promise<{
    success: boolean;
    message: string;
    data?: TokenPair & { user: any };
  }> {
    if (!refreshToken) {
      return { success: false, message: '缺少刷新令牌' };
    }

    // 验证Refresh Token
    const userId = jwtUtils.verifyRefreshToken(refreshToken);
    if (!userId) {
      return { success: false, message: '刷新令牌无效或已过期，请重新登录' };
    }

    try {
      // 查询用户（确认用户仍然存在且状态正常）
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        return { success: false, message: '用户不存在' };
      }

      // 生成新的Token对
      const tokens = jwtUtils.generateTokens({
        id: user.id,
        phone: user.phone,
        memberType: user.memberType,
        memberExpireAt: user.memberExpireAt,
      });

      const userProfile = this.buildUserProfile(user);

      logger.info(`[认证] Token刷新: ${user.phone}`);

      return {
        success: true,
        message: 'Token刷新成功',
        data: {
          ...tokens,
          user: userProfile,
        },
      };
    } catch (error) {
      logger.error('[认证] Token刷新失败', error instanceof Error ? error : undefined);
      return { success: false, message: 'Token刷新失败，请重新登录' };
    }
  }

  /**
   * 退出登录
   */
  async logout(_userId: string): Promise<{ success: boolean; message: string }> {
    // 当前为无状态JWT，后续可接入Redis黑名单做Token主动失效
    logger.info(`[认证] 用户登出: ${_userId}`);
    return { success: true, message: '已退出登录' };
  }

  // ============================================
  // 私有方法
  // ============================================

  /**
   * 构建前端需要的用户信息格式
   */
  private buildUserProfile(user: {
    id: string;
    phone: string;
    nickname: string | null;
    avatar: string | null;
    memberType: string;
    memberExpireAt: Date | null;
    trialStartedAt: Date | null;
    createdAt: Date;
  }) {
    const now = new Date();

    // 计算会员状态
    const isMember =
      user.memberType === 'PAID' ||
      (user.memberType === 'TRIAL' && user.memberExpireAt && user.memberExpireAt > now);

    // 计算剩余试用天数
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

export const authService = new AuthService();
