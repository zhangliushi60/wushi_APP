import { Router } from 'express';
import { asyncHandler } from '../middleware/validator';
import { authMiddleware } from '../middleware/auth.middleware';
import { ErrorController } from '../controllers/error.controller';

const router = Router();
const controller = new ErrorController();
router.use(authMiddleware);

// 错题本概览统计
router.get('/overview', asyncHandler(controller.getOverview.bind(controller)));

// 按领域分组的错题列表
router.get('/', asyncHandler(controller.getGroupedList.bind(controller)));

// 标记为已掌握
router.patch('/:id/master', asyncHandler(controller.markAsMastered.bind(controller)));

// 删除单条错题
router.delete('/:id', asyncHandler(controller.deleteError.bind(controller)));

// 清空已掌握错题
router.delete('/mastered/clear', asyncHandler(controller.clearMasteredErrors.bind(controller)));

export default router;
