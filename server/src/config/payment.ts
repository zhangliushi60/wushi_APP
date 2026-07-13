import dotenv from 'dotenv';
dotenv.config();

/**
 * 支付配置
 *
 * 支持微信支付（API V3）和支付宝，以及会员定价。
 *
 * 对应环境变量：
 * — 微信支付 —
 * - WECHAT_PAY_MCH_ID             商户号（10位）
 * - WECHAT_PAY_API_KEY_V3         API V3 密钥（32位）
 * - WECHAT_APICLIENT_CERT_PATH    商户证书路径
 * - WECHAT_APICLIENT_KEY_PATH     商户私钥路径
 * - WECHAT_SERIAL_NO              商户证书序列号
 * - WECHAT_NOTIFY_URL             支付回调通知 URL
 *
 * — 支付宝 —
 * - ALIPAY_APP_ID                 应用 ID
 * - ALIPAY_PRIVATE_KEY            应用私钥
 * - ALIPAY_PUBLIC_KEY             支付宝公钥
 * - ALIPAY_NOTIFY_URL             异步通知 URL
 */

/** 微信支付配置 */
export interface WechatPayConfig {
  mchId: string;
  apiKeyV3: string;
  apiClientCertPath: string;
  apiClientKeyPath: string;
  serialNo: string;
  notifyUrl: string;
}

/** 支付宝配置 */
export interface AlipayConfig {
  appId: string;
  privateKey: string;
  publicKey: string;
  notifyUrl: string;
}

/** 会员定价（元） */
export interface MembershipPricing {
  /** 月度 */
  monthly: number;
  /** 季度 */
  quarterly: number;
  /** 年度 */
  yearly: number;
}

export interface PaymentConfig {
  wechat: WechatPayConfig;
  alipay: AlipayConfig;
  /** 会员定价 */
  pricing: MembershipPricing;
}

export const paymentConfig: PaymentConfig = {
  wechat: {
    mchId: process.env.WECHAT_PAY_MCH_ID || '',
    apiKeyV3: process.env.WECHAT_PAY_API_KEY_V3 || '',
    apiClientCertPath: process.env.WECHAT_APICLIENT_CERT_PATH || '',
    apiClientKeyPath: process.env.WECHAT_APICLIENT_KEY_PATH || '',
    serialNo: process.env.WECHAT_SERIAL_NO || '',
    notifyUrl: process.env.WECHAT_NOTIFY_URL || '',
  },

  alipay: {
    appId: process.env.ALIPAY_APP_ID || '',
    privateKey: process.env.ALIPAY_PRIVATE_KEY || '',
    publicKey: process.env.ALIPAY_PUBLIC_KEY || '',
    notifyUrl: process.env.ALIPAY_NOTIFY_URL || '',
  },

  pricing: {
    monthly: parseFloat(process.env.MEMBERSHIP_PRICE_MONTHLY || '29.90'),
    quarterly: parseFloat(process.env.MEMBERSHIP_PRICE_QUARTERLY || '79.90'),
    yearly: parseFloat(process.env.MEMBERSHIP_PRICE_YEARLY || '299.00'),
  },
};

/**
 * 检查微信支付是否已配置
 */
export function isWechatPayReady(): boolean {
  const w = paymentConfig.wechat;
  return !!(w.mchId && w.apiKeyV3 && w.serialNo && w.notifyUrl);
}

/**
 * 检查支付宝是否已配置
 */
export function isAlipayReady(): boolean {
  const a = paymentConfig.alipay;
  return !!(a.appId && a.privateKey && a.publicKey && a.notifyUrl);
}

export default paymentConfig;
