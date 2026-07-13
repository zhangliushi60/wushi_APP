import { Request, Response, NextFunction } from 'express';

/**
 * 会员权限校验中间件
 * 检查用户会员状态，非付费用户返回402+preview内容
 * 
 * 使用方式: requireMembership('ai_explain')
 * 
 * 权限规则:
 * - PAID: 全部功能可用
 * - TRIAL: 同PAID（试用期享受全部权益）
 * - FREE: 返回402 + preview内容前2行
 */
const MEMBERSHIP_REQUIRED_FEATURES: Record<string, boolean> = {
  ai_explain: true,     // AI深度解析
  case_analysis: true,   // 案例分析辅导
  essay_review: true,    // 论文批改
  smart_recommend: true, // 智能推荐
  unlimited_quiz: true,  // 不限刷题次数
  enhanced_errorbook: true, // 错题本增强版
} as const;

type MembershipFeature = keyof typeof MEMBERSHIP_REQUIRED_FEATURES;

export function requireMembership(feature?: MembershipFeature) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;
    if (!user) {
      return res.status(401).json({
        success: false,
        code: 'UNAUTHORIZED',
        message: '请先登录',
      });
    }

    // 检查会员状态
    const isTrialOrPaid = user.memberType === 'TRIAL' || user.memberType === 'PAID';
    let isMemberValid = isTrialOrPaid;

    // 如果是PAID/TRIAL类型，还需检查是否过期
    if (isTrialOrPaid && user.memberExpireAt) {
      isMemberValid = new Date(user.memberExpireAt) > new Date();
    }

    if (!isMemberValid) {
      return res.status(402).json({
        success: false,
        code: 'MEMBERSHIP_REQUIRED',
        message: '该功能需要开通AI会员',
        data: {
          feature,
          memberType: user.memberType,
          upgradeUrl: '/membership',
          previewLines: 2, // 免费用户可预览行数
        },
      });
    }

    next();
  };
}

// 别名导出，兼容 import { membershipMiddleware } 用法
export { requireMembership as membershipMiddleware };
