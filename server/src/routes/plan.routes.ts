/**
 * 备考计划路由
 */
import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../middleware/validator.js';
import * as planCtrl from '../controllers/plan.controller.js';

const router = Router();

// 所有计划接口需要登录
router.use(authMiddleware);

// 偏好设置
router.post('/preferences', asyncHandler(planCtrl.savePreferences));
router.get('/preferences', asyncHandler(planCtrl.getPreferences));
router.get('/preferences/status', asyncHandler(planCtrl.getOnboardingStatus));

// 今日计划
router.post('/today', asyncHandler(planCtrl.generateTodayPlan));
router.get('/today', asyncHandler(planCtrl.getTodayPlan));

// 历史计划
router.get('/history', asyncHandler(planCtrl.getPlanHistory));

// 任务操作
router.patch('/tasks/:taskId/complete', asyncHandler(planCtrl.completeTask));
router.patch('/tasks/:taskId/feedback', asyncHandler(planCtrl.submitTaskFeedback));

export default router;
