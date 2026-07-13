/**
 * TypeScript 类型定义 - 用户模块
 */

/** 会员类型 */
export type MemberType = 'FREE' | 'TRIAL' | 'PAID';

/** 用户信息（从API返回） */
export interface UserProfile {
  id: string;
  phone: string;
  nickname: string;
  avatar: string | null;
  memberType: MemberType;
  memberExpireAt: string | null;
  trialStartedAt: string | null;
  createdAt: string;
  /** 计算字段：剩余试用天数（trial时有效） */
  trialDaysRemaining?: number;
  /** 计算字段：是否是会员（含试用） */
  isMember: boolean;
}

/** 登录请求参数 */
export interface LoginRequest {
  phone: string;
  smsCode: string;
}

/** 登录响应 */
export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: UserProfile;
}

/** 发送验证码请求 */
export interface SendCodeRequest {
  phone: string;
}
