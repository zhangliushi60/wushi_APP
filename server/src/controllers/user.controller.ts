import { Request, Response } from 'express';
import { z } from 'zod';
import { userService } from '../services/user.service.js';
import logger from '../lib/logger.js';

// ============================================
// 请求体校验 Schema
// ============================================
const updateProfileSchema = z.object({
  nickname: z
    .string()
    .min(1, '昵称不能为空')
    .max(20, '昵称最多20个字符')
    .optional(),
  avatar: z.string().url('头像地址格式不正确').optional(),
});

// ============================================
// User Controller
// ============================================
export class UserController {
  /**
   * GET /api/users/profile
   * 获取当前用户信息
   */
  getProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user!.id;

      const userProfile = await userService.getProfile(userId);

      if (!userProfile) {
        res.status(404).json({
          success: false,
          code: 'USER_NOT_FOUND',
          message: '用户不存在',
        });
        return;
      }

      res.json({ success: true, data: userProfile });
    } catch (error) {
      logger.error('[UserController] getProfile异常', error instanceof Error ? error : undefined);
      res.status(500).json({
        success: false,
        code: 'INTERNAL_ERROR',
        message: '服务器内部错误',
      });
    }
  };

  /**
   * PUT /api/users/profile
   * 更新用户信息（昵称、头像）
   */
  updateProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user!.id;

      // 参数校验
      const parsed = updateProfileSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          code: 'VALIDATION_ERROR',
          message: parsed.error.errors[0]?.message || '参数错误',
        });
        return;
      }

      const userProfile = await userService.updateProfile(userId, parsed.data);

      res.json({ success: true, data: userProfile });
    } catch (error: any) {
      if (error.message === '至少需要修改一项') {
        res.status(400).json({
          success: false,
          code: 'VALIDATION_ERROR',
          message: '至少需要修改一项',
        });
        return;
      }
      logger.error('[UserController] updateProfile异常', error instanceof Error ? error : undefined);
      res.status(500).json({
        success: false,
        code: 'INTERNAL_ERROR',
        message: '服务器内部错误',
      });
    }
  };

  /**
   * GET /api/users/stats
   * 获取用户学习统计数据（答题数、正确率、连续打卡天数等）
   */
  getStats = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user!.id;
      const stats = await userService.getStats(userId);
      res.json({ success: true, data: stats });
    } catch (error) {
      logger.error('[UserController] getStats异常', error instanceof Error ? error : undefined);
      res.status(500).json({
        success: false,
        code: 'INTERNAL_ERROR',
        message: '服务器内部错误',
      });
    }
  };
}
