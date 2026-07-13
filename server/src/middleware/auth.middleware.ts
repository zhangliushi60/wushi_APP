import { Router, Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { jwtConfig } from '../config/index.js';

// 扩展Request类型以包含用户信息
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        phone: string;
        memberType: string;
        memberExpireAt: Date | null;
      };
    }
  }
}

/**
 * JWT认证中间件
 * 从Authorization头提取Bearer Token，验证并解析用户信息挂载到req.user
 */
export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        code: 'UNAUTHORIZED',
        message: '请先登录',
      });
    }

    const token = authHeader.substring(7);
    
    const decoded = jwt.verify(token, jwtConfig.accessSecret) as {
      id: string;
      phone: string;
      memberType: string;
      memberExpireAt: Date | null;
    };

    req.user = decoded;
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({
        success: false,
        code: 'TOKEN_EXPIRED',
        message: '登录已过期，请重新登录',
      });
    }
    return res.status(401).json({
      success: false,
      code: 'INVALID_TOKEN',
      message: '无效的登录凭证',
    });
  }
}

/**
 * 可选认证中间件（不拦截未登录用户，但会尝试解析token）
 */
export function optionalAuthMiddleware(req: Request, _res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = jwt.verify(token, jwtConfig.accessSecret) as any;
      req.user = decoded;
    }
    next();
  } catch {
    // Token无效则忽略，继续作为游客访问
    next();
  }
}
