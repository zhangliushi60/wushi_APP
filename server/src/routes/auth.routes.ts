import { Router } from 'express';
import { asyncHandler } from '../middleware/validator.js';
import { optionalAuthMiddleware } from '../middleware/auth.middleware.js';
import { AuthController } from '../controllers/auth.controller.js';

const router = Router();
const controller = new AuthController();

// ============================================
// 公开接口（无需认证）
// ============================================

// 发送手机验证码
router.post('/sms/send-code', asyncHandler(controller.sendCode.bind(controller)));

// 手机号+验证码登录（新用户自动注册）
router.post('/login', asyncHandler(controller.login.bind(controller)));

// 刷新Access Token
router.post('/refresh-token', asyncHandler(controller.refreshToken.bind(controller)));

// ============================================
// 需要认证的接口
// ============================================

// 退出登录
router.post('/logout', optionalAuthMiddleware, asyncHandler(controller.logout.bind(controller)));

export default router;
