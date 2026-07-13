import { Router } from 'express';
import { asyncHandler } from '../middleware/validator';
import { authMiddleware } from '../middleware/auth.middleware';
import { QuizController } from '../controllers/quiz.controller';

const router = Router();
const controller = new QuizController();

// 所有路由需要认证
router.use(authMiddleware);

// 章节列表（十大知识领域 + 用户进度）
router.get('/chapters', asyncHandler(controller.getChapters.bind(controller)));

// 题目列表（分页、按章节筛选）
router.get('/questions', asyncHandler(controller.getQuestions.bind(controller)));

// 单题详情
router.get('/questions/:id', asyncHandler(controller.getQuestionDetail.bind(controller)));

// 提交答案（判分 + 写答题记录 + 自动归集错题 + 返回基础解析）
router.post('/questions/:id/submit', asyncHandler(controller.submitAnswer.bind(controller)));

// 批量提交答案（交卷场景）
router.post('/submit-batch', asyncHandler(controller.submitBatchAnswers.bind(controller)));

// 获取章节练习统计
router.get('/chapters/:chapterId/stats', asyncHandler(controller.getChapterStats.bind(controller)));

export default router;
