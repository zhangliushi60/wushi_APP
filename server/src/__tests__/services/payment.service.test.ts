import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock MembershipService
vi.mock('../../services/membership.service.js', () => ({
  default: {
    handlePaymentCallback: vi.fn(),
  },
}));

vi.mock('../../lib/logger.js', () => ({
  default: { info: vi.fn(), error: vi.fn() },
  logger: { info: vi.fn(), error: vi.fn() },
}));

let paymentService: any;
let MembershipService: any;

beforeEach(async () => {
  vi.clearAllMocks();
  const mod = await import('../../services/payment.service.js');
  paymentService = mod.paymentService;
  MembershipService = (await import('../../services/membership.service.js')).default;
});

describe('PaymentService', () => {
  describe('processWechatNotify', () => {
    it('应能通过 out_trade_no 解析订单号', async () => {
      const result = await paymentService.processWechatNotify({
        out_trade_no: 'WX20250101001',
        id: 'tx_wx_001',
      });
      expect(result.success).toBe(true);
      expect(MembershipService.handlePaymentCallback).toHaveBeenCalledWith(
        'WX20250101001',
        'tx_wx_001'
      );
    });

    it('应能通过 orderNo 解析订单号', async () => {
      const result = await paymentService.processWechatNotify({
        orderNo: 'WX20250102001',
        id: 'tx_wx_002',
      });
      expect(result.success).toBe(true);
      expect(MembershipService.handlePaymentCallback).toHaveBeenCalledWith(
        'WX20250102001',
        'tx_wx_002'
      );
    });

    it('无法解析订单号时应返回失败', async () => {
      const result = await paymentService.processWechatNotify({
        id: 'tx_no_order',
      });
      expect(result.success).toBe(false);
      expect(result.message).toBe('无法解析订单号');
    });
  });

  describe('processAlipayNotify', () => {
    it('TRADE_SUCCESS 应触发回调', async () => {
      const result = await paymentService.processAlipayNotify({
        out_trade_no: 'ALI001',
        trade_no: 'ali_tx_001',
        trade_status: 'TRADE_SUCCESS',
      });
      expect(result.success).toBe(true);
      expect(MembershipService.handlePaymentCallback).toHaveBeenCalledWith('ALI001', 'ali_tx_001');
    });

    it('TRADE_FINISHED 也应触发回调', async () => {
      const result = await paymentService.processAlipayNotify({
        out_trade_no: 'ALI002',
        trade_no: 'ali_tx_002',
        trade_status: 'TRADE_FINISHED',
      });
      expect(result.success).toBe(true);
      expect(MembershipService.handlePaymentCallback).toHaveBeenCalledWith('ALI002', 'ali_tx_002');
    });

    it('WAIT_BUYER_PAY 不应触发回调', async () => {
      const result = await paymentService.processAlipayNotify({
        out_trade_no: 'ALI003',
        trade_no: 'ali_tx_003',
        trade_status: 'WAIT_BUYER_PAY',
      });
      expect(result.success).toBe(true);
      expect(MembershipService.handlePaymentCallback).not.toHaveBeenCalled();
    });
  });

  describe('processAlipayReturn', () => {
    it('TRADE_SUCCESS 应生成成功回跳 URL', () => {
      const url = paymentService.processAlipayReturn({
        out_trade_no: 'ALI001',
        trade_status: 'TRADE_SUCCESS',
      });
      expect(url).toContain('status=success');
      expect(url).toContain('wushiapp://');
    });

    it('非成功状态应生成 pending 回跳 URL', () => {
      const url = paymentService.processAlipayReturn({
        out_trade_no: 'ALI002',
        trade_status: 'WAIT_BUYER_PAY',
      });
      expect(url).toContain('status=pending');
    });
  });
});
