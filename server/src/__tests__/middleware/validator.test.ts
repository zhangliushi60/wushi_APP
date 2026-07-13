import { describe, it, expect, vi } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { asyncHandler } from '../../middleware/validator.js';

function mockReq(): Partial<Request> {
  return {};
}

function mockRes(): Partial<Response> {
  const res: any = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

describe('asyncHandler', () => {
  it('成功场景应正常返回', async () => {
    let called = false;
    const fn: any = async (_req: Request, _res: Response) => {
      called = true;
    };
    const wrapped = asyncHandler(fn);
    const req = mockReq() as Request;
    const res = mockRes() as Response;
    const next = vi.fn();

    await wrapped(req, res, next);
    expect(called).toBe(true);
    expect(next).not.toHaveBeenCalled();
  });

  it('Promise 抛出异常应传递给 next', async () => {
    const testError = new Error('业务逻辑错误');
    const fn: any = async () => {
      throw testError;
    };
    const wrapped = asyncHandler(fn);
    const next = vi.fn();

    await wrapped(mockReq() as Request, mockRes() as Response, next);
    expect(next).toHaveBeenCalledWith(testError);
  });

  it('同步抛出异常也应传递给 next', async () => {
    const testError = new Error('参数错误');
    const fn: any = () => {
      throw testError;
    };
    const wrapped = asyncHandler(fn);
    const next = vi.fn();

    await wrapped(mockReq() as Request, mockRes() as Response, next);
    expect(next).toHaveBeenCalledWith(testError);
  });
});
