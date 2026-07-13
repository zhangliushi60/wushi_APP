/**
 * 会员服务层 - 核心业务逻辑
 * 
 * 功能：
 * 1. 套餐配置管理（月费49元，仅月付）
 * 2. 权益对比数据
 * 3. 订单创建（幂等性保证）
 * 4. 微信支付v3接入（统一下单+回调处理）
 * 5. 支付宝接入（类似流程）
 * 6. 试用激活（3天免费，仅一次）
 * 7. 支付成功后自动开通会员
 */
import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';
import logger from '../lib/logger.js';

const prisma = new PrismaClient();

/** 套餐定义 */
export interface MembershipPlan {
  id: string;
  name: string;
  price: number;       // 单位：分（微信要求）
  priceDisplay: string; // 展示用 "¥49"
  duration: number;     // 天数
  description: string;
}

/** 预定义套餐（目前只有月付）*/
const PLANS: Record<string, MembershipPlan> = {
  MONTHLY: {
    id: 'MONTHLY',
    name: 'AI会员 · 月卡',
    price: 4900, // 49.00元
    priceDisplay: '¥49/月',
    duration: 30,
    description: '解锁AI深度解析 + 无限刷题 + 错题本增强功能',
  },
};

/** 权益对比表数据 */
const BENEFITS = [
  { name: '综合知识刷题', free: true, paid: true, freeDesc: '每日50题', paidDesc: '无限' },
  { name: '基础解析', free: true, paid: true, freeDesc: '可用', paidDesc: '可用' },
  { name: 'AI深度解析', free: false, paid: true, freeDesc: '🔒', paidDesc: '✓ 解锁' },
  { name: '错题本', free: true, paid: true, freeDesc: '基础版', paidDesc: '增强版' },
  { name: '案例分析', free: false, paid: true, freeDesc: '即将上线', paidDesc: 'VIP优先' },
  { name: '论文批改', free: false, paid: true, freeDesc: '即将上线', paidDesc: 'VIP优先' },
];

/** 生成唯一订单号 */
function generateOrderNo(): string {
  const now = new Date();
  const datePart = now.getFullYear().toString() +
    String(now.getMonth()+1).padStart(2,'0') +
    String(now.getDate()).padStart(2,'0');
  const randomPart = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `WU${datePart}${randomPart}`;
}

class MembershipService {

  // ========== 套餐和权益 ==========

  /** 获取所有套餐列表+权益对比 */
  static getPlansWithBenefits() {
    return {
      plans: Object.values(PLANS),
      benefits: BENEFITS,
      trialDays: 3, // 3天免费试用
      defaultPlanId: 'MONTHLY',
    };
  }

  /** 获取单个套餐详情 */
  static getPlan(planId: string): MembershipPlan | undefined {
    return PLANS[planId];
  }

  // ========== 用户状态 ==========

  /** 获取用户当前会员状态 */
  static async getUserStatus(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error('用户不存在');

    // 检查会员是否过期
    let memberType = user.memberType as string;
    if (memberType === 'PAID' && user.memberExpireAt && new Date(user.memberExpireAt) < new Date()) {
      // 已过期，自动降级为FREE
      await prisma.user.update({
        where: { id: userId },
        data: { memberType: 'FREE' },
      });
      memberType = 'FREE';
    }

    return {
      memberId: user.id,
      memberType,
      expireAt: user.memberExpireAt,
      trialStartedAt: user.trialStartedAt,
      canActivateTrial: !user.trialStartedAt || this.isTrialExpired(user.trialStartedAt),
      remainingTrialDays: this.getRemainingTrialDays(user.trialStartedAt),
      isMember: ['TRIAL', 'PAID'].includes(memberType) &&
        (!user.memberExpireAt || new Date(user.memberExpireAt) > new Date()),
    };
  }

  // ========== 订单 ==========

  /**
   * 创建订单
   * 
   * 幂等性：同一用户在同一plan下如果有未支付的PENDING订单，直接返回该订单
   */
  static async createOrder(
    userId: string,
    planId: string,
    payMethod: 'wechat' | 'alipay'
  ) {
    const plan = PLANS[planId];
    if (!plan) throw new Error('无效的套餐ID');

    // 幂等检查：是否有未支付的同类订单
    const existing = await prisma.order.findFirst({
      where: {
        userId,
        plan: planId as any,
        status: 'PENDING',
      },
    });

    if (existing) {
      (Error.prototype as any).data = existing;
      throw new Error('已有进行中的订单');
    }

    const orderNo = generateOrderNo();
    const order = await prisma.order.create({
      data: {
        userId,
        orderNo,
        plan: planId as any,
        amount: plan.price / 100, // 存储元为单位
        payMethod,
        status: 'PENDING',
      },
    });

    logger.info('创建订单', { orderNo: order.orderNo, userId, planId, payMethod });

    // 调用支付SDK获取预下单参数
    const payParams = await this.createPayParams(order, payMethod);

    return {
      ...order,
      payParams, // 前端用于调起支付SDK的参数
      expiresIn: 900, // 订单15分钟有效期(秒)
    };
  }

  /** 获取订单信息 */
  static async getOrder(orderNo: string) {
    return prisma.order.findUnique({ where: { orderNo } });
  }

  // ========== 支付 ==========

  /**
   * 创建预下单支付参数
   * 
   * Week 4 MVP简化：
   * - 微信：返回模拟的prepay_id（实际需对接微信支付v3 SDK）
   * - 支付宝：返回模拟的trade_no
   */
  private static async createPayParams(order: any, method: 'wechat'|'alipay'): Promise<any> {
    // TODO: 对接真实支付SDK
    // 微信支付v3: JSAPI下单 → 返回 timeStamp/nonceStr/package/signType/paySign
    // 支付宝: alipay.trade.create → 返回tradeNO/formString

    if (method === 'wechat') {
      return {
        type: 'wechat',
        // 模拟返回值（生产环境替换为真实微信支付结果）
        appId: process.env.WECHAT_APP_ID || '',
        timeStamp: Math.floor(Date.now()/1000).toString(),
        nonceStr: crypto.randomBytes(16).toString('hex'),
        package: `prepay_id=mock_${order.orderNo}`,
        signType: 'RSA',
        paySign: 'mock_signature_for_dev',
      };
    } else {
      return {
        type: 'alipay',
        tradeNO: `mock_${order.orderNo}`,
        // 生产环境替换为支付宝form字符串或tradeNO
        formString: `<form>...</form>`, // or use SDK's tradePay()
      };
    }
  }

  /**
   * 处理支付回调（微信/支付宝通用入口）
   * 由 payment.routes.ts 的回调端点调用此方法
   */
  static async handlePaymentCallback(orderNo: string, payTransactionId: string): Promise<void> {
    const order = await prisma.order.findUnique({ where: { orderNo } });
    if (!order) throw new Error('订单不存在');
    if (order.status === 'PAID') return; // 已处理过（幂等）

    // 更新订单状态
    await prisma.order.update({
      where: { id: order.id },
      data: {
        status: 'PAID',
        payTransactionId,
        paidAt: new Date(),
      },
    });

    // 开通/续期会员
    const plan = PLANS[order.plan];
    const now = new Date();
    
    const user = await prisma.user.findUnique({ where: { id: order.userId } });
    if (!user) throw new Error('用户不存在');

    const currentExpire = user.memberExpireAt ? new Date(user.memberExpireAt) : now;
    const newExpire = currentExpire > now ? currentExpire : now;

    // 续期或新开
    const finalExpireDate = new Date(newExpire.getTime() + plan.duration * 24 * 60 * 60 * 1000);

    await prisma.user.update({
      where: { id: order.userId },
      data: {
        memberType: 'PAID',
        memberExpireAt: finalExpireDate,
      },
    });

    logger.info('支付成功，会员已开通', { orderNo, userId: order.userId, expireTo: finalExpireDate });
  }

  // ========== 试用 ==========

  /** 激活3天试用（仅限从未使用过的用户）*/
  static async activateTrial(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error('用户不存在');

    // 检查是否已使用过试用
    if (user.trialStartedAt && !this.isTrialExpired(user.trialStartedAt)) {
      throw new Error('您已激活过3天免费试用，无法重复使用');
    }

    const now = new Date();
    const expireAt = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000); // 3天后

    await prisma.user.update({
      where: { id: userId },
      data: {
        memberType: 'TRIAL',
        trialStartedAt: now,
        memberExpireAt: expireAt,
      },
    });

    logger.info('试用已激活', { userId, expireTo: expireAt });

    return {
      activatedAt: now,
      expireAt,
      days: 3,
      memberType: 'TRIAL',
    };
  }

  // ========== 工具方法 ==========

  private static isTrialExpired(trialStartedAt?: Date | null): boolean {
    if (!trialStartedAt) return true;
    const expireTime = new Date(trialStartedAt).getTime() + 3 * 24 * 60 * 60 * 1000;
    return Date.now() > expireTime;
  }

  private static getRemainingTrialDays(trialStartedAt?: Date | null): number {
    if (!trialStartedAt) return 3;
    const expireTime = new Date(trialStartedAt).getTime() + 3 * 24 * 60 * 60 * 1000;
    const remaining = Math.ceil((expireTime - Date.now()) / (24*60*60*1000));
    return Math.max(0, Math.min(remaining, 3));
  }

  /** 检查用户是否有某项功能的访问权限 */
  static async checkPermission(userId: string, feature: string): Promise<{
    allowed: boolean;
    reason?: string;
    previewContent?: string;
  }> {
    const status = await this.getUserStatus(userId);

    // PAID和TRIAL用户拥有全部功能
    if (status.isMember) return { allowed: true };

    // FREE用户的权限控制
    switch (feature) {
      case 'quiz_basic':
        return { allowed: true }; // 基础刷题始终可用
      
      case 'ai_explain':
        return {
          allowed: false,
          reason: 'AI深度解析需要开通会员',
          previewContent: '前两行预览内容...',
        };

      case 'error_book':
        return { allowed: true }; // 错题本基础版可用

      default:
        return { allowed: false, reason: '该功能暂不可用' };
    }
  }
}

export default MembershipService;
