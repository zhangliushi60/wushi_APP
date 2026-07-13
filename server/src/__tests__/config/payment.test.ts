import { describe, it, expect, beforeEach, vi } from 'vitest';

beforeEach(() => {
  vi.resetModules();
  for (const key of Object.keys(process.env)) {
    if (key.startsWith('WECHAT_') || key.startsWith('ALIPAY_') || key.startsWith('MEMBERSHIP_')) {
      delete process.env[key];
    }
  }
});

async function loadPaymentModule() {
  return await import('../../config/payment.js');
}

describe('paymentConfig', () => {
  it('默认会员定价', async () => {
    const { paymentConfig } = await loadPaymentModule();
    expect(paymentConfig.pricing.monthly).toBe(29.90);
    expect(paymentConfig.pricing.quarterly).toBe(79.90);
    expect(paymentConfig.pricing.yearly).toBe(299.00);
  });

  it('微信支付字段默认均为空字符串', async () => {
    const { paymentConfig } = await loadPaymentModule();
    expect(paymentConfig.wechat.mchId).toBe('');
    expect(paymentConfig.wechat.apiKeyV3).toBe('');
    expect(paymentConfig.wechat.serialNo).toBe('');
    expect(paymentConfig.wechat.notifyUrl).toBe('');
  });

  it('支付宝字段默认均为空字符串', async () => {
    const { paymentConfig } = await loadPaymentModule();
    expect(paymentConfig.alipay.appId).toBe('');
    expect(paymentConfig.alipay.privateKey).toBe('');
    expect(paymentConfig.alipay.publicKey).toBe('');
    expect(paymentConfig.alipay.notifyUrl).toBe('');
  });

  it('应正确解析自定义会员定价', async () => {
    process.env.MEMBERSHIP_PRICE_MONTHLY = '49.90';
    process.env.MEMBERSHIP_PRICE_QUARTERLY = '129.00';
    process.env.MEMBERSHIP_PRICE_YEARLY = '399.00';
    const { paymentConfig } = await loadPaymentModule();
    expect(paymentConfig.pricing.monthly).toBe(49.90);
    expect(paymentConfig.pricing.quarterly).toBe(129.00);
    expect(paymentConfig.pricing.yearly).toBe(399.00);
  });
});

describe('isWechatPayReady', () => {
  it('未配置时返回 false', async () => {
    const { isWechatPayReady } = await loadPaymentModule();
    expect(isWechatPayReady()).toBe(false);
  });

  it('部分配置时返回 false', async () => {
    process.env.WECHAT_PAY_MCH_ID = '1234567890';
    process.env.WECHAT_PAY_API_KEY_V3 = '32chars_secret_key_for_v3_test';
    // 缺少 serialNo 和 notifyUrl
    const { isWechatPayReady } = await loadPaymentModule();
    expect(isWechatPayReady()).toBe(false);
  });

  it('全量配置时返回 true', async () => {
    process.env.WECHAT_PAY_MCH_ID = '1234567890';
    process.env.WECHAT_PAY_API_KEY_V3 = '32chars_secret_key_for_v3_test';
    process.env.WECHAT_SERIAL_NO = 'SERIAL123';
    process.env.WECHAT_NOTIFY_URL = 'https://api.wushi.app/wx/notify';
    const { isWechatPayReady } = await loadPaymentModule();
    expect(isWechatPayReady()).toBe(true);
  });
});

describe('isAlipayReady', () => {
  it('未配置时返回 false', async () => {
    const { isAlipayReady } = await loadPaymentModule();
    expect(isAlipayReady()).toBe(false);
  });

  it('全量配置时返回 true', async () => {
    process.env.ALIPAY_APP_ID = '2021001234567890';
    process.env.ALIPAY_PRIVATE_KEY = '-----BEGIN RSA PRIVATE KEY-----';
    process.env.ALIPAY_PUBLIC_KEY = '-----BEGIN PUBLIC KEY-----';
    process.env.ALIPAY_NOTIFY_URL = 'https://api.wushi.app/ali/notify';
    const { isAlipayReady } = await loadPaymentModule();
    expect(isAlipayReady()).toBe(true);
  });
});
