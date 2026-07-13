import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SmsService } from '../../lib/sms.js';

describe('SmsService', () => {
  let sms: SmsService;

  beforeEach(() => {
    vi.resetModules();
    sms = new SmsService();
  });

  describe('generateCode', () => {
    it('应生成 6 位数字验证码', () => {
      const code = SmsService.generateCode();
      expect(code).toMatch(/^\d{6}$/);
      // 范围检查
      const num = parseInt(code, 10);
      expect(num).toBeGreaterThanOrEqual(100000);
      expect(num).toBeLessThanOrEqual(999999);
    });

    it('多次调用应生成不同验证码（概率测试）', () => {
      const codes = new Set(
        Array.from({ length: 10 }, () => SmsService.generateCode())
      );
      // 10 次中至少有 2 个不同（概率极高）
      expect(codes.size).toBeGreaterThanOrEqual(2);
    });
  });

  describe('sendVerificationCode', () => {
    it('开发环境应模拟发送成功', async () => {
      const result = await sms.sendVerificationCode('13800138001', '123456');
      expect(result.success).toBe(true);
      expect(result.message).toBe('开发环境模拟发送成功');
      expect(result.requestId).toMatch(/^dev-mock-/);
    });
  });
});
