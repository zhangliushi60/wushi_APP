import { Router } from 'express';
import { asyncHandler } from '../middleware/validator.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { HomeController } from '../controllers/home.controller.js';

const router = Router();
const controller = new HomeController();
router.use(authMiddleware);

// 首页数据聚合API
router.get('/dashboard', asyncHandler(controller.getDashboard.bind(controller)));

export default router;
