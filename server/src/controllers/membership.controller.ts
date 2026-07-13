/**
 * 会员控制器
 * 
 * 处理会员相关的所有HTTP请求：
 * - 套餐查询、权益对比
 * - 订单创建与状态查询
 * - 试用激活
 */
import { Request, Response } from 'express';
import MembershipService from '../services/membership.service.js';
import logger from '../lib/logger.js';

export class MembershipController {

  /**
   * GET /api/membership/status - 获取用户会员状态
   * 返回：当前memberType、到期时间、是否可用试用等
   */
  getMembershipStatus = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    try {
      const status = await MembershipService.getUserStatus(userId);
      res.json({ code: 200, data: status });
    } catch (error: any) {
      logger.error('获取会员状态失败', error);
      res.status(500).json({ code: 500, message: error.message || '服务器错误' });
    }
  };

  /**
   * GET /api/membership/plans - 获取套餐列表和权益对比
   */
  getPlans = async (_req: Request, res: Response) => {
    const plans = await MembershipService.getPlansWithBenefits();
    res.json({ code: 200, data: plans });
  };

  /**
   * POST /api/membership/orders - 创建订单
   * Body: { planId, payMethod }
   * 返回：订单号、金额、支付参数（微信/支付宝预下单结果）
   */
  createOrder = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { planId, payMethod } = req.body;

    if (!planId) return res.status(400).json({ code: 400, message: '缺少planId' });
    if (!['wechat', 'alipay'].includes(payMethod)) {
      return res.status(400).json({ code: 400, message: 'payMethod必须为wechat或alipay' });
    }

    try {
      const orderResult = await MembershipService.createOrder(userId, planId, payMethod);
      res.json({ code: 200, data: orderResult });
    } catch (error: any) {
      if (error.message === '已有进行中的订单') {
        res.status(409).json({ code: 409, message: error.message, data: error.data });
      } else {
        logger.error('创建订单失败', error);
        res.status(500).json({ code: 500, message: error.message || '创建订单失败' });
      }
    }
  };

  /**
   * GET /api/membership/orders/:orderNo - 查询订单状态
   */
  getOrderStatus = async (req: Request, res: Response) => {
    const { orderNo } = req.params;
    try {
      const order = await MembershipService.getOrder(orderNo);
      if (!order) return res.status(404).json({ code: 404, message: '订单不存在' });
      res.json({ code: 200, data: order });
    } catch (error: any) {
      res.status(500).json({ code: 500, message: error.message });
    }
  };

  /**
   * POST /api/membership/trial/activate - 激活3天试用
   * 条件：从未使用过试用的用户
   */
  activateTrial = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    try {
      const result = await MembershipService.activateTrial(userId);
      res.json({ code: 200, data: result });
    } catch (error: any) {
      const msg = error.message || '';
      if (msg.includes('已使用') || msg.includes('已激活')) {
        res.status(400).json({ code: 400, message: msg });
      } else {
        logger.error('激活试用失败', error);
        res.status(500).json({ code: 500, message: msg || '激活失败' });
      }
    }
  };
}
