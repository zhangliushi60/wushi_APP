import { Router } from 'express';
import { asyncHandler } from '../middleware/validator.js';
import { optionalAuthMiddleware } from '../middleware/auth.middleware.js';
import { rateLimitMiddleware } from '../middleware/rateLimit.middleware.js';
import { AuthController } from '../controllers/auth.controller.js';

const router = Router();
const controller = new AuthController();

// ============================================
// 公开接口（无需认证）- 含限流保护
// ============================================

// 发送手机验证码（5次/分钟，防止短信轰炸）
const smsLimiter = rateLimitMiddleware({ windowMs: 60_000, maxRequests: 5 });
router.post('/sms/send-code', smsLimiter, asyncHandler(controller.sendCode.bind(controller)));

// 手机号+验证码登录（10次/分钟，防止暴力破解）
const loginLimiter = rateLimitMiddleware({ windowMs: 60_000, maxRequests: 10 });
router.post('/login', loginLimiter, asyncHandler(controller.login.bind(controller)));

// 刷新Access Token
router.post('/refresh-token', asyncHandler(controller.refreshToken.bind(controller)));

// ============================================
// 需要认证的接口
// ============================================

// 退出登录
router.post('/logout', optionalAuthMiddleware, asyncHandler(controller.logout.bind(controller)));

export default router;
