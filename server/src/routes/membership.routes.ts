import { Router } from 'express';
import { asyncHandler } from '../middleware/validator.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { MembershipController } from '../controllers/membership.controller.js';

const router = Router();
const controller = new MembershipController();
router.use(authMiddleware);

// 获取当前会员状态和套餐信息
router.get('/status', asyncHandler(controller.getMembershipStatus.bind(controller)));

// 获取权益对比信息
router.get('/plans', asyncHandler(controller.getPlans.bind(controller)));

// 创建订单
router.post('/orders', asyncHandler(controller.createOrder.bind(controller)));

// 查询订单状态
router.get('/orders/:orderNo', asyncHandler(controller.getOrderStatus.bind(controller)));

// 激活试用（新用户3天免费试用）
router.post('/trial/activate', asyncHandler(controller.activateTrial.bind(controller)));

export default router;
