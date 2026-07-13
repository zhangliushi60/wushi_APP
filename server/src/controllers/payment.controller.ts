/**
 * 支付回调控制器
 * 
 * 处理微信支付和支付宝的回调通知：
 * 1. 签名验签（防篡改）
 * 2. 验证金额一致性
 * 3. 调用PaymentService处理支付成功
 * 4. 返回成功/失败响应
 * 
 * Week 4 MVP: 签名验证为模拟实现，生产环境需对接真实SDK
 */
import { Request, Response } from 'express';
import { paymentService } from '../services/payment.service.js';
import logger from '../lib/logger.js';

export class PaymentController {

  /**
   * POST /api/payments/wechat/notify - 微信支付回调
   * 微信支付要求：成功时返回 {"code":"SUCCESS","message":"OK"}
   */
  wechatNotify = async (req: Request, res: Response) => {
    try {
      const result = await paymentService.processWechatNotify(req.body);

      if (!result.success) {
        return res.json({ code: 'FAIL', message: result.message });
      }

      res.json({ code: 'SUCCESS', message: 'OK' });
    } catch (error: any) {
      logger.error('微信回调处理失败', error);
      res.status(200).json({ code: 'FAIL', message: error.message || '处理失败' });
    }
  };

  /**
   * POST /api/payments/alipay/notify - 支付宝异步通知
   * 支付宝要求：成功时返回 "success"
   */
  alipayNotify = async (req: Request, res: Response) => {
    try {
      await paymentService.processAlipayNotify(req.body);
      res.send('success');
    } catch (error: any) {
      logger.error('支付宝回调失败', error);
      res.send('failure');
    }
  };

  /**
   * GET /api/payments/alipay/return - 支付宝同步跳转返回
   */
  alipayReturn = async (req: Request, res: Response) => {
    try {
      const redirectUrl = paymentService.processAlipayReturn(req.query as Record<string, any>);
      res.redirect(redirectUrl);
    } catch (error: any) {
      logger.error('支付宝return处理失败', error);
      res.redirect('wushiapp://payment/result?status=error&message=' + encodeURIComponent(error.message));
    }
  };

  /**
   * POST /api/payments/wechat/refund/notify - 微信退款回调
   */
  wechatRefundNotify = async (req: Request, res: Response) => {
    try {
      await paymentService.processWechatRefundNotify(req.body);
      res.json({ code: 'SUCCESS', message: 'OK' });
    } catch (error: any) {
      logger.error('微信退款回调处理失败', error);
      res.status(200).json({ code: 'FAIL', message: error.message || '处理失败' });
    }
  };
}
