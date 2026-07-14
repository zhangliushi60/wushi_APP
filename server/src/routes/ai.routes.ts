import { Router } from 'express';
import { asyncHandler } from '../middleware/validator.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { membershipMiddleware } from '../middleware/membership.middleware.js';
import { AIController } from '../controllers/ai.controller.js';

const router = Router();
const controller = new AIController();

router.use(authMiddleware);

/**
 * GET /api/ai/cache?questionId=xxx - 检查AI解析缓存是否存在
 * 
 * 无需会员权限，仅检查Redis缓存是否命中。
 * 前端在显示AI解析Tab前调用此接口，决定走缓存读取还是SSE实时生成。
 */
router.get('/cache',
  asyncHandler(controller.checkCache.bind(controller))
);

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
