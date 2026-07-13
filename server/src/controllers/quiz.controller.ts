import { Request, Response } from 'express';
import { quizService, KNOWLEDGE_AREAS } from '../services/quiz.service.js';

export class QuizController {
  /**
   * 获取章节列表（十大知识领域 + 用户进度统计）
   * GET /api/quizzes/chapters
   */
  getChapters = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const data = await quizService.getChapters(userId);
    res.json({ code: 200, data });
  };

  /**
   * 获取题目列表（分页 + 按章节筛选）
   * GET /api/quizzes/questions?chapterId=INTEGRATION&page=1&limit=20&difficulty=
   */
  getQuestions = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { chapterId, page = '1', limit = '20', difficulty } = req.query;

    const data = await quizService.getQuestions(userId, {
      chapterId: chapterId as string | undefined,
      page: parseInt(page as string),
      limit: parseInt(limit as string),
      difficulty: difficulty ? parseInt(difficulty as string) : undefined,
    });

    res.json({ code: 200, data });
  };

  /**
   * 获取单题详情（含完整题干和选项）
   * GET /api/quizzes/questions/:id
   */
  getQuestionDetail = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { id } = req.params;

    const question = await quizService.getQuestionDetail(userId, id);

    if (!question) {
      res.status(404).json({ code: 404, message: '题目不存在' });
      return;
    }

    res.json({ code: 200, data: question });
  };

  /**
   * 提交单题答案（核心业务逻辑）
   * POST /api/quizzes/questions/:id/submit
   */
  submitAnswer = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { id: questionId } = req.params;
    const { answer, durationSec, source: rawSource = 'practice' } = req.body;

    // 参数校验
    if (!answer || !['A', 'B', 'C', 'D'].includes(answer)) {
      res.status(400).json({ code: 400, message: '答案必须是 A/B/C/D' });
      return;
    }

    try {
      const data = await quizService.submitAnswer(userId, questionId, answer, durationSec || 0, rawSource);
      res.json({ code: 200, data });
    } catch (error: any) {
      if (error.message === '题目不存在') {
        res.status(404).json({ code: 404, message: '题目不存在' });
        return;
      }
      throw error;
    }
  };

  /**
   * 批量提交答案（交卷场景）
   * POST /api/quizzes/submit-batch
   */
  submitBatchAnswers = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { answers }: { answers: Array<{ questionId: string; answer: string; durationSec?: number }> } = req.body;

    if (!Array.isArray(answers) || answers.length === 0) {
      res.status(400).json({ code: 400, message: '提交数据不能为空' });
      return;
    }

    if (answers.length > 100) {
      res.status(400).json({ code: 400, message: '单次最多提交100道题' });
      return;
    }

    const data = await quizService.submitBatchAnswers(userId, answers);
    res.json({ code: 200, data });
  };

  /**
   * 获取章节练习统计
   * GET /api/quizzes/chapters/:chapterId/stats
   */
  getChapterStats = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { chapterId } = req.params;

    const data = await quizService.getChapterStats(userId, chapterId);
    res.json({ code: 200, data });
  };
}
