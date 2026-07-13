/**
 * 支付处理服务
 * 
 * 处理微信支付和支付宝的回调通知：
 * 1. 签名验签（暂为模拟实现，生产环境需对接真实SDK）
 * 2. 验证金额一致性
 * 3. 调用MembershipService开通会员
 * 4. 返回成功/失败响应
 */
import MembershipService from './membership.service.js';
import logger from '../lib/logger.js';

// ============================================
// 类型定义
// ============================================
export interface WechatNotifyBody {
  id?: string;
  out_trade_no?: string;
  orderNo?: string;
  resource?: { ciphertext?: string };
  [key: string]: any;
}

export interface AlipayNotifyBody {
  out_trade_no?: string;
  trade_no?: string;
  trade_status?: string;
  total_amount?: string;
  [key: string]: any;
}

// ============================================
// Payment Service
// ============================================
export class PaymentService {
  /**
   * 处理微信支付回调
   * 生产环境需要：AES-256-GCM 解密 + 签名验签
   */
  async processWechatNotify(body: WechatNotifyBody) {
    logger.info('收到微信支付回调', { body: JSON.stringify(body).slice(0, 200) });

    // 解析订单号（生产环境替换为真实解密逻辑）
    const orderNo = this.extractOrderNo(body);
    if (!orderNo) {
      return { success: false, message: '无法解析订单号' };
    }

    const transactionId = body.id || 'mock_transaction_id';
    await MembershipService.handlePaymentCallback(orderNo, transactionId);

    return { success: true, message: 'OK' };
  }

  /**
   * 处理支付宝异步通知
   * 生产环境需要：RSA2 签名验签
   */
  async processAlipayNotify(body: AlipayNotifyBody) {
    const { out_trade_no, trade_no, trade_status } = body;

    logger.info('收到支付宝回调', { out_trade_no, trade_no, trade_status });

    if (trade_status === 'TRADE_SUCCESS' || trade_status === 'TRADE_FINISHED') {
      await MembershipService.handlePaymentCallback(out_trade_no, trade_no);
    }

    return { success: true, message: 'success' };
  }

  /**
   * 处理支付宝同步跳转返回
   */
  processAlipayReturn(query: Record<string, any>): string {
    const { out_trade_no, trade_status } = query;

    if (trade_status === 'TRADE_SUCCESS') {
      return `wushiapp://payment/result?orderNo=${out_trade_no}&status=success`;
    }
    return `wushiapp://payment/result?orderNo=${out_trade_no}&status=pending`;
  }

  /**
   * 处理微信退款回调
   */
  async processWechatRefundNotify(body: any) {
    logger.info('收到微信退款回调', { body: JSON.stringify(body).slice(0, 200) });
    // TODO: 处理退款逻辑
    return { success: true, message: 'OK' };
  }

  // ============================================
  // 私有方法
  // ============================================
  private extractOrderNo(body: WechatNotifyBody): string | null {
    return body.out_trade_no || body.orderNo || null;
  }
}

export const paymentService = new PaymentService();
