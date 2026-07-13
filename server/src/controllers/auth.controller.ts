import { Request, Response } from 'express';
import { z } from 'zod';
import { authService } from '../services/auth.service.js';
import logger from '../lib/logger.js';

// ============================================
// 请求体校验 Schema
// ============================================
const phoneSchema = z.object({
  phone: z
    .string()
    .min(1, '手机号不能为空')
    .regex(/^1[3-9]\d{9}$/, '请输入正确的手机号'),
});

const loginSchema = z.object({
  phone: z
    .string()
    .min(1, '手机号不能为空')
    .regex(/^1[3-9]\d{9}$/, '请输入正确的手机号'),
  smsCode: z
    .string()
    .min(4, '验证码至少4位')
    .max(6, '验证码最多6位'),
});

const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, '刷新令牌不能为空'),
});

// ============================================
// Auth Controller
// ============================================
export class AuthController {
  /**
   * POST /api/auth/sms/send-code
   * 发送手机验证码
   */
  sendCode = async (req: Request, res: Response): Promise<void> => {
    try {
      // 参数校验
      const parsed = phoneSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          code: 'VALIDATION_ERROR',
          message: parsed.error.errors[0]?.message || '参数错误',
        });
        return;
      }

      const { phone } = parsed.data;
      const result = await authService.sendVerificationCode(phone);

      if (!result.success) {
        res.status(400).json({
          success: false,
          code: 'SMS_SEND_FAILED',
          message: result.message,
        });
        return;
      }

      res.json({
        success: true,
        message: result.message,
        data: {
          devCode: result.devCode,
        },
      });
    } catch (error) {
      logger.error('[AuthController] sendCode异常', error instanceof Error ? error : undefined);
      res.status(500).json({
        success: false,
        code: 'INTERNAL_ERROR',
        message: '服务器内部错误',
      });
    }
  };

  /**
   * POST /api/auth/login
   * 手机号+验证码登录（自动注册）
   */
  login = async (req: Request, res: Response): Promise<void> => {
    try {
      // 参数校验
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          code: 'VALIDATION_ERROR',
          message: parsed.error.errors[0]?.message || '参数错误',
        });
        return;
      }

      const { phone, smsCode } = parsed.data;
      const result = await authService.login(phone, smsCode);

      if (!result.success) {
        res.status(401).json({
          success: false,
          code: 'LOGIN_FAILED',
          message: result.message,
        });
        return;
      }

      res.json({
        success: true,
        data: result.data,
      });
    } catch (error) {
      logger.error('[AuthController] login异常', error instanceof Error ? error : undefined);
      res.status(500).json({
        success: false,
        code: 'INTERNAL_ERROR',
        message: '服务器内部错误',
      });
    }
  };

  /**
   * POST /api/auth/refresh-token
   * 刷新Access Token
   */
  refreshToken = async (req: Request, res: Response): Promise<void> => {
    try {
      // 参数校验
      const parsed = refreshTokenSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          code: 'VALIDATION_ERROR',
          message: parsed.error.errors[0]?.message || '参数错误',
        });
        return;
      }

      const { refreshToken } = parsed.data;
      const result = await authService.refreshTokens(refreshToken);

      if (!result.success) {
        res.status(401).json({
          success: false,
          code: 'REFRESH_FAILED',
          message: result.message,
        });
        return;
      }

      res.json({
        success: true,
        data: result.data,
      });
    } catch (error) {
      logger.error('[AuthController] refreshToken异常', error instanceof Error ? error : undefined);
      res.status(500).json({
        success: false,
        code: 'INTERNAL_ERROR',
        message: '服务器内部错误',
      });
    }
  };

  /**
   * POST /api/auth/logout
   * 退出登录
   */
  logout = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id || '';
      const result = await authService.logout(userId);

      res.json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      logger.error('[AuthController] logout异常', error instanceof Error ? error : undefined);
      res.status(500).json({
        success: false,
        code: 'INTERNAL_ERROR',
        message: '服务器内部错误',
      });
    }
  };
}
