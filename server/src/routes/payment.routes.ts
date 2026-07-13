/**
 * 支付回调路由
 * 
 * 微信支付v3和支付宝的异步通知/回调端点
 * 这些端点不需要JWT认证（支付平台直接调用）
 */
import { Router } from 'express';
import { asyncHandler } from '../middleware/validator.js';
import { PaymentController } from '../controllers/payment.controller.js';

const router = Router();
const controller = new PaymentController();

// 微信支付v3 - 支付结果通知
router.post('/wechat/notify', asyncHandler(controller.wechatNotify.bind(controller)));

// 微信支付v3 - 退款结果通知
router.post('/wechat/refund/notify', asyncHandler(controller.wechatRefundNotify.bind(controller)));

// 支付宝 - 异步通知
router.post('/alipay/notify', asyncHandler(controller.alipayNotify.bind(controller)));

// 支付宝 - 同步跳转返回（GET）
router.get('/alipay/return', asyncHandler(controller.alipayReturn.bind(controller)));

export default router;
