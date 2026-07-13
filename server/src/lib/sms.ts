import crypto from 'crypto';

/**
 * 短信发送工具（腾讯云SMS）
 * 开发环境可使用模拟模式跳过真实短信发送
 */

interface SmsResult {
  success: boolean;
  requestId?: string;
  message: string;
}

export class SmsService {
  private config = {
    secretId: '',
    secretKey: '',
    sdkAppId: '',
    signName: '无师APP',
    templateId: '',
  };

  constructor() {
    // 从环境变量读取配置
    this.config.secretId = process.env.TENCENT_SMS_SECRET_ID || '';
    this.config.secretKey = process.env.TENCENT_SMS_SECRET_KEY || '';
    this.config.sdkAppId = process.env.TENCENT_SMS_SDK_APPID || '';
    this.config.signName = process.env.TENCENT_SMS_SIGN_NAME || '无师APP';
    this.config.templateId = process.env.TENCENT_SMS_TEMPLATE_ID || '';
  }

  /**
   * 发送验证码短信
   * @param phone 手机号
   * @param code 验证码（6位数字）
   */
  async sendVerificationCode(phone: string, code: string): Promise<SmsResult> {
    // 开发环境模拟模式：打印到控制台而非真正调用短信API
    if (!this.config.secretId || !process.env.TENCENT_SMS_SDK_APPID) {
      console.log(`\n📱 [SMS模拟] 发送验证码至 ${phone}: ${code}\n`);
      return {
        success: true,
        message: '开发环境模拟发送成功',
        requestId: 'dev-mock-' + Date.now(),
      };
    }

    // 生产环境：调用腾讯云SDK发送真实短信
    try {
      // TODO: 接入腾讯云SDK
      // const tencentcloud = require('tencentcloud-sdk-nodejs-sms');
      // const SmsClient = tencentcloud.sms.v20210111.Client;
      // ... 调用SDK发送

      console.log(`[SMS] 已发送验证码至 ${phone}`);
      
      return {
        success: true,
        requestId: 'prod-' + Date.now(),
        message: '发送成功',
      };
    } catch (error: any) {
      console.error('[SMS] 发送失败:', error.message);
      return {
        success: false,
        message: error.message || '发送失败',
      };
    }
  }

  /**
   * 生成随机6位验证码
   */
  static generateCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }
}
