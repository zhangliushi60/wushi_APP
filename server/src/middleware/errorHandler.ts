import { Request, Response, NextFunction } from 'express';

/**
 * 全局错误处理中间件
 * 统一错误格式输出，避免泄露内部堆栈信息
 */
interface AppError extends Error {
  statusCode?: number;
  code?: string;
  details?: unknown;
}

export function errorHandler(err: AppError, _req: Request, res: Response, _next: NextFunction) {
  const statusCode = err.statusCode || 500;
  
  // 记录内部服务器错误日志
  console.error(`[ERROR] ${new Date().toISOString()} ${err.message}`, {
    stack: statusCode === 500 ? err.stack : undefined,
    code: err.code,
  });

  // 根据错误类型返回对应响应
  const errorResponse: Record<string, unknown> = {
    success: false,
    message: getErrorMessage(statusCode),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  };

  if (err.code) {
    errorResponse.code = err.code;
  }
  if (err.details && statusCode !== 500) {
    errorResponse.details = err.details;
  }

  res.status(statusCode).json(errorResponse);
}

function getErrorMessage(statusCode: number): string {
  const messages: Record<number, string> = {
    400: '请求参数有误',
    401: '未授权访问，请先登录',
    402: '需要开通会员',
    403: '无权执行此操作',
    404: '请求的资源不存在',
    429: '请求过于频繁，请稍后再试',
    500: '服务器内部错误，请稍后重试',
    502: '服务暂不可用',
    503: '服务正在维护中',
  };
  return messages[statusCode] || '未知错误';
}
