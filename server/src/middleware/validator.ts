import { Request, Response, NextFunction, RequestHandler } from 'express';

/**
 * 异步路由处理器包装器
 * 自动捕获async函数中的异常并传递给errorHandler中间件
 * 
 * 使用方式:
 * router.get('/users', asyncHandler(userController.getUsers));
 */
export function asyncHandler(fn: RequestHandler) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      Promise.resolve(fn(req, res, next)).catch(next);
    } catch (err) {
      next(err);
    }
  };
}
