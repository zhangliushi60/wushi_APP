import { Request, Response, NextFunction } from 'express';

/**
 * 简单限流中间件 - 基于内存的滑动窗口
 * 生产环境建议使用 Redis 或 rate-limiter-flexible 库
 */

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

// 内存存储（开发环境够用）
const limiters = new Map<string, RateLimitEntry>();

interface RateLimitOptions {
  windowMs?: number;  // 时间窗口（毫秒），默认60000(1分钟)
  maxRequests?: number; // 最大请求数，默认60
  keyGenerator?: (req: Request) => string; // 自定义key生成器
}

export function rateLimitMiddleware(options: RateLimitOptions = {}) {
  const windowMs = options.windowMs || 60 * 1000; // 1分钟
  const maxRequests = options.maxRequests || 60;
  const keyGenerator = options.keyGenerator || ((req) => req.ip || 'unknown');

  return (req: Request, res: Response, next: NextFunction) => {
    const key = keyGenerator(req);
    const now = Date.now();

    const entry = limiters.get(key);

    if (!entry || now > entry.resetTime) {
      // 新窗口或已过期
      limiters.set(key, { count: 1, resetTime: now + windowMs });
      setRateLimitHeaders(res, maxRequests, maxRequests - 1, now + windowMs);
      return next();
    }

    entry.count++;

    if (entry.count > maxRequests) {
      return res.status(429).json({
        success: false,
        code: 'RATE_LIMIT_EXCEEDED',
        message: `请求过于频繁，请在${Math.ceil((entry.resetTime - now) / 1000)}秒后重试`,
        retryAfter: Math.ceil((entry.resetTime - now) / 1000),
      });
    }

    setRateLimitHeaders(res, maxRequests, maxRequests - entry.count, entry.resetTime);
    next();
  };
}

function setRateLimitHeaders(res: Response, limit: number, remaining: number, resetTime: number) {
  res.setHeader('X-RateLimit-Limit', limit);
  res.setHeader('X-RateLimit-Remaining', remaining);
  res.setHeader('X-RateLimit-Reset', Math.ceil(resetTime / 1000));
}

// 定期清理过期条目（每5分钟）
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of limiters.entries()) {
    if (now > entry.resetTime) {
      limiters.delete(key);
    }
  }
}, 5 * 60 * 1000);
