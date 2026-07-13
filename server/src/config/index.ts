import dotenv from 'dotenv';
dotenv.config();

// ============================================
// 子模块：拆分为独立文件管理，此处统一重导出
// ============================================

// 数据库 — config/database.ts
export { databaseConfig } from './database.js';
export type { DatabaseConfig } from './database.js';

// Redis — config/redis.ts
export { redisConfig } from './redis.js';
export type { RedisConfig } from './redis.js';

// AI 模型 — config/ai.ts
export { aiConfig, isAIEnabled, getActiveProvider } from './ai.js';
export type { AIConfig, AIProviderConfig } from './ai.js';

// 支付 — config/payment.ts
export { paymentConfig, isWechatPayReady, isAlipayReady } from './payment.js';
export type { PaymentConfig, WechatPayConfig, AlipayConfig, MembershipPricing } from './payment.js';

// ============================================
// 以下为未拆分的轻量配置
// ============================================

// JWT配置
export const jwtConfig = {
  accessSecret: process.env.JWT_ACCESS_SECRET || 'wushi-dev-access-secret-key-2026-min-32chars!!',
  refreshSecret: process.env.JWT_REFRESH_SECRET || 'wushi-dev-refresh-secret-key-2026-min-32chars!!',
  accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
};

// 腾讯云短信配置
export const smsConfig = {
  secretId: process.env.TENCENT_SMS_SECRET_ID || '',
  secretKey: process.env.TENCENT_SMS_SECRET_KEY || '',
  sdkAppId: process.env.TENCENT_SMS_SDK_APPID || '',
  signName: process.env.TENCENT_SMS_SIGN_NAME || '无师APP',
  templateId: process.env.TENCENT_SMS_TEMPLATE_ID || '',
  // 验证码有效期(分钟)
  codeExpireMinutes: parseInt(process.env.SMS_CODE_EXPIRE_MINUTES || '5', 10),
};

// 服务配置
export const serverConfig = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
};
