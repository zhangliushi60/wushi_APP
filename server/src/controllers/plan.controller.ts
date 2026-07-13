/**
 * 备考计划控制器
 * 千人千面核心 API：偏好收集、计划生成、任务打卡、反馈调整
 */
import { Request, Response } from 'express';
import * as planService from '../services/plan.service.js';
import logger from '../lib/logger.js';

/**
 * POST /api/plans/preferences
 * 保存用户备考偏好（入门引导完成后调用）
 */
export async function savePreferences(req: Request, res: Response) {
  try {
    const userId = req.user!.id;
    const { examType, targetDate, availableMinutesPerDay, weakAreas, learningGoal } = req.body;

    if (!examType || !availableMinutesPerDay || !weakAreas?.length) {
      return res.status(400).json({
        success: false,
        code: 'VALIDATION_ERROR',
        message: '请填写完整的备考信息（考试类型、可用时间、薄弱领域为必填）',
      });
    }

    const pref = await planService.savePreferences(userId, {
      examType,
      targetDate,
      availableMinutesPerDay,
      weakAreas,
      learningGoal: learningGoal || 'PASS',
    });

    return res.json({
      success: true,
      data: {
        id: pref.id,
        onboardingCompleted: pref.onboardingCompleted,
      },
    });
  } catch (e: any) {
    logger.error('[Plan] 保存偏好失败', e.message);
    return res.status(500).json({ success: false, code: 'SERVER_ERROR', message: '保存失败' });
  }
}

/**
 * GET /api/plans/preferences
 * 获取用户备考偏好
 */
export async function getPreferences(req: Request, res: Response) {
  try {
    const userId = req.user!.id;
    const pref = await planService.getPreferences(userId);

    return res.json({
      success: true,
      data: pref,
    });
  } catch (e: any) {
    logger.error('[Plan] 获取偏好失败', e.message);
    return res.status(500).json({ success: false, code: 'SERVER_ERROR', message: '获取失败' });
  }
}

/**
 * POST /api/plans/today
 * 生成/获取今日备考计划
 */
export async function generateTodayPlan(req: Request, res: Response) {
  try {
    const userId = req.user!.id;
    const plan = await planService.generateTodayPlan(userId);

    return res.json({
      success: true,
      data: plan,
    });
  } catch (e: any) {
    if (e.message === '尚未完成备考偏好设置') {
      return res.status(400).json({
        success: false,
        code: 'NO_PREFERENCES',
        message: '请先完成备考偏好设置',
      });
    }
    logger.error('[Plan] 生成计划失败', e.message);
    return res.status(500).json({ success: false, code: 'SERVER_ERROR', message: '生成计划失败' });
  }
}

/**
 * GET /api/plans/today
 * 获取今日已有计划（不重新生成）
 */
export async function getTodayPlan(req: Request, res: Response) {
  try {
    const userId = req.user!.id;
    const plan = await planService.getTodayPlan(userId);

    return res.json({
      success: true,
      data: plan,
    });
  } catch (e: any) {
    logger.error('[Plan] 获取今日计划失败', e.message);
    return res.status(500).json({ success: false, code: 'SERVER_ERROR', message: '获取失败' });
  }
}

/**
 * GET /api/plans/history
 * 获取历史计划列表
 */
export async function getPlanHistory(req: Request, res: Response) {
  try {
    const userId = req.user!.id;
    const limit = parseInt(req.query.limit as string) || 7;
    const plans = await planService.getPlanHistory(userId, limit);

    return res.json({
      success: true,
      data: plans,
    });
  } catch (e: any) {
    logger.error('[Plan] 获取历史计划失败', e.message);
    return res.status(500).json({ success: false, code: 'SERVER_ERROR', message: '获取失败' });
  }
}

/**
 * PATCH /api/plans/tasks/:taskId/complete
 * 完成任务打卡
 */
export async function completeTask(req: Request, res: Response) {
  try {
    const userId = req.user!.id;
    const taskId = req.params.taskId as string;
    const { actualMinutes } = req.body;

    const task = await planService.completeTask(taskId, userId, actualMinutes);

    return res.json({
      success: true,
      data: task,
    });
  } catch (e: any) {
    if (e.message === '任务不存在或无权操作') {
      return res.status(404).json({ success: false, code: 'NOT_FOUND', message: e.message });
    }
    logger.error('[Plan] 完成任务失败', e.message);
    return res.status(500).json({ success: false, code: 'SERVER_ERROR', message: '操作失败' });
  }
}

/**
 * PATCH /api/plans/tasks/:taskId/feedback
 * 提交任务难度反馈
 */
export async function submitTaskFeedback(req: Request, res: Response) {
  try {
    const userId = req.user!.id;
    const taskId = req.params.taskId as string;
    const { feedback } = req.body;

    if (!['TOO_EASY', 'TOO_HARD', 'JUST_RIGHT'].includes(feedback)) {
      return res.status(400).json({
        success: false,
        code: 'VALIDATION_ERROR',
        message: '反馈值无效，请使用 TOO_EASY / TOO_HARD / JUST_RIGHT',
      });
    }

    const task = await planService.submitTaskFeedback(taskId, userId, feedback);

    return res.json({
      success: true,
      data: {
        id: task.id,
        feedback: task.feedback,
        message: feedback === 'TOO_HARD' ? '已记录，AI将减少后续难度' :
                 feedback === 'TOO_EASY' ? '已记录，AI将增加挑战性' :
                 '感谢反馈，当前难度合适',
      },
    });
  } catch (e: any) {
    if (e.message === '任务不存在或无权操作') {
      return res.status(404).json({ success: false, code: 'NOT_FOUND', message: e.message });
    }
    logger.error('[Plan] 提交反馈失败', e.message);
    return res.status(500).json({ success: false, code: 'SERVER_ERROR', message: '操作失败' });
  }
}

/**
 * GET /api/plans/preferences/status
 * 检查用户是否已完成入门引导（轻量接口）
 */
export async function getOnboardingStatus(req: Request, res: Response) {
  try {
    const userId = req.user!.id;
    const pref = await planService.getPreferences(userId);

    return res.json({
      success: true,
      data: {
        onboardingCompleted: !!pref?.onboardingCompleted,
      },
    });
  } catch (e: any) {
    logger.error('[Plan] 检查状态失败', e.message);
    return res.status(500).json({ success: false, code: 'SERVER_ERROR', message: '查询失败' });
  }
}
