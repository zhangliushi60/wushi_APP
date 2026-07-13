import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { errorHandler } from '../../middleware/errorHandler.js';

function mockRes(): Partial<Response> {
  const res: any = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res as Partial<Response>;
}

function createAppError(message: string, statusCode: number, code?: string, details?: unknown): Error {
  const err: any = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  err.details = details;
  return err;
}

describe('errorHandler', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('应返回 500 和相关消息', () => {
    const err = createAppError('数据库连接失败', 500);
    const req = {} as Request;
    const res = mockRes();
    const next = vi.fn();

    errorHandler(err, req, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: false, message: '服务器内部错误，请稍后重试' })
    );
  });

  it('应返回 401 未授权', () => {
    const err = createAppError('未登录', 401);
    const req = {} as Request;
    const res = mockRes();

    errorHandler(err, req, res as Response, vi.fn());

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ message: '未授权访问，请先登录' })
    );
  });

  it('应返回 404 并包含消息', () => {
    const err = createAppError('题目不存在', 404);
    const req = {} as Request;
    const res = mockRes();

    errorHandler(err, req, res as Response, vi.fn());

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ message: '请求的资源不存在' })
    );
  });

  it('有 code 时应包含 code', () => {
    const err = createAppError('验证失败', 400, 'INVALID_PHONE');
    const req = {} as Request;
    const res = mockRes();

    errorHandler(err, req, res as Response, vi.fn());

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: false, code: 'INVALID_PHONE' })
    );
  });

  it('有 details 且 statusCode 不等于 500 时应包含 details', () => {
    const err = createAppError('参数校验失败', 400, 'VALIDATION_ERROR', [
      { field: 'phone', message: '手机号格式错误' },
    ]);
    const req = {} as Request;
    const res = mockRes();

    errorHandler(err, req, res as Response, vi.fn());

    const callArg = (res.json as any).mock.calls[0][0];
    expect(callArg.details).toEqual([
      { field: 'phone', message: '手机号格式错误' },
    ]);
  });

  it('statusCode 为 500 时不应暴露 details', () => {
    const err = createAppError('崩溃', 500, undefined, 'secret_info');
    const req = {} as Request;
    const res = mockRes();

    errorHandler(err, req, res as Response, vi.fn());

    const callArg = (res.json as any).mock.calls[0][0];
    expect(callArg.details).toBeUndefined();
  });

  it('429 应返回限流消息', () => {
    const err = createAppError('限流', 429);
    const req = {} as Request;
    const res = mockRes();

    errorHandler(err, req, res as Response, vi.fn());

    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ message: '请求过于频繁，请稍后再试' })
    );
  });

  it('无 statusCode 的普通 Error 默认 500', () => {
    const err = new Error('未知错误') as any;
    const req = {} as Request;
    const res = mockRes();

    errorHandler(err, req, res as Response, vi.fn());

    expect(res.status).toHaveBeenCalledWith(500);
  });

  it('开发环境应在响应中包含 stack', async () => {
    process.env.NODE_ENV = 'development';
    vi.resetModules();
    const { errorHandler: devHandler } = await import('../../middleware/errorHandler.js');

    const err = new Error('debug 错误') as any;
    err.statusCode = 500;
    const req = {} as Request;
    const res = mockRes();

    devHandler(err, req, res as Response, vi.fn());

    const callArg = (res.json as any).mock.calls[0][0];
    expect(callArg.stack).toBeDefined();
  });
});
