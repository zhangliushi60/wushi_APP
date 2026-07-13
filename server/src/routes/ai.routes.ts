import { Router } from 'express';
import { asyncHandler } from '../middleware/validator.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { membershipMiddleware } from '../middleware/membership.middleware.js';
import { AIController } from '../controllers/ai.controller.js';

const router = Router();
const controller = new AIController();

router.use(authMiddleware);

/**
 * POST /api/ai/explain - AI深度解析（SSE流式输出）
 * 
 * 会员专享接口：
 * - FREE用户返回402 + preview内容前2行
 * - TRIAL/PAID用户可正常获取流式AI解析
 */
router.post('/explain',
  membershipMiddleware('ai_explain'),  // 权限校验中间件
  asyncHandler(controller.explain.bind(controller))
);

export default router;
