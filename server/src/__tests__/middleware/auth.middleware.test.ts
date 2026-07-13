import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response, NextFunction } from 'express';

// 使用 jsonwebtoken 生成真实 token 供测试
import jwt from 'jsonwebtoken';

const ACCESS_SECRET = 'wushi-test-access-secret-key-minimum-32chars!!';

// 在导入中间件前设定环境变量
beforeEach(async () => {
  vi.resetModules();
  process.env.JWT_ACCESS_SECRET = ACCESS_SECRET;
});

async function loadAuthMiddleware() {
  return await import('../../middleware/auth.middleware.js');
}

function mockReq(header?: string): Partial<Request> {
  return {
    headers: header ? { authorization: header } : {},
  };
}

function mockRes(): Partial<Response> {
  const res: any = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res as Partial<Response>;
}

function mockNext(): NextFunction {
  return vi.fn();
}

describe('authMiddleware', () => {
  it('无 Authorization header 时应返回 401', async () => {
    const { authMiddleware } = await loadAuthMiddleware();
    const req = mockReq();
    const res = mockRes();
    const next = mockNext();

    authMiddleware(req as Request, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ code: 'UNAUTHORIZED', message: '请先登录' })
    );
    expect(next).not.toHaveBeenCalled();
  });

  it('Authorization header 格式错误时应返回 401', async () => {
    const { authMiddleware } = await loadAuthMiddleware();
    const req = mockReq('Basic dGVzdDp0ZXN0');
    const res = mockRes();
    const next = mockNext();

    authMiddleware(req as Request, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ code: 'UNAUTHORIZED' })
    );
  });

  it('有效 Bearer token 应调用 next 并设置 req.user', async () => {
    const { authMiddleware } = await loadAuthMiddleware();
    const validToken = jwt.sign(
      { id: 'u1', phone: '13800138000', memberType: 'FREE', memberExpireAt: null },
      ACCESS_SECRET,
      { expiresIn: '15m' }
    );
    const req = mockReq(`Bearer ${validToken}`);
    const res = mockRes();
    const next = mockNext();

    authMiddleware(req as Request, res as Response, next);

    expect(next).toHaveBeenCalled();
    expect((req as any).user).toBeDefined();
    expect((req as any).user.id).toBe('u1');
    expect((req as any).user.phone).toBe('13800138000');
  });

  it('伪造/无效 token 应返回 401 INVALID_TOKEN', async () => {
    const { authMiddleware } = await loadAuthMiddleware();
    const req = mockReq('Bearer fake.invalid.token');
    const res = mockRes();
    const next = mockNext();

    authMiddleware(req as Request, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ code: 'INVALID_TOKEN' })
    );
  });

  it('过期 token 应返回 401 TOKEN_EXPIRED', async () => {
    const { authMiddleware } = await loadAuthMiddleware();
    const expiredToken = jwt.sign(
      { id: 'u1', phone: '13800138000', memberType: 'FREE' },
      ACCESS_SECRET,
      { expiresIn: '0s' } // 立即过期
    );
    // 稍等一下让 token 过期
    await new Promise(r => setTimeout(r, 1100));

    const req = mockReq(`Bearer ${expiredToken}`);
    const res = mockRes();
    const next = mockNext();

    authMiddleware(req as Request, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ code: 'TOKEN_EXPIRED' })
    );
  });
});

describe('optionalAuthMiddleware', () => {
  it('无 token 时应直接调用 next（不报错）', async () => {
    const { optionalAuthMiddleware } = await loadAuthMiddleware();
    const req = mockReq();
    const res = mockRes();
    const next = mockNext();

    optionalAuthMiddleware(req as Request, res as Response, next);

    expect(next).toHaveBeenCalled();
    expect((req as any).user).toBeUndefined();
  });

  it('有效 token 时应挂载 user', async () => {
    const { optionalAuthMiddleware } = await loadAuthMiddleware();
    const validToken = jwt.sign(
      { id: 'u2', phone: '13900139000', memberType: 'PAID' },
      ACCESS_SECRET,
      { expiresIn: '15m' }
    );
    const req = mockReq(`Bearer ${validToken}`);
    const res = mockRes();
    const next = mockNext();

    optionalAuthMiddleware(req as Request, res as Response, next);

    expect(next).toHaveBeenCalled();
    expect((req as any).user).toBeDefined();
    expect((req as any).user.id).toBe('u2');
  });
});
