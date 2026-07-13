import { Router } from 'express';
import { asyncHandler } from '../middleware/validator.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { UserController } from '../controllers/user.controller.js';

const router = Router();
const controller = new UserController();

// 所有用户路由需要认证
router.use(authMiddleware);

// 获取当前用户信息
router.get('/profile', asyncHandler(controller.getProfile.bind(controller)));

// 更新用户信息（昵称、头像）
router.put('/profile', asyncHandler(controller.updateProfile.bind(controller)));

// 获取学习统计数据
router.get('/stats', asyncHandler(controller.getStats.bind(controller)));

export default router;
