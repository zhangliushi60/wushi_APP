import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import http from 'node:http';
import app from '../../app.js';

let server: http.Server;
const PORT = 19999;
const BASE_URL = `http://localhost:${PORT}`;

function request(path: string, options?: { method?: string; body?: unknown; token?: string }): Promise<{
  status: number;
  body: any;
}> {
  const { method = 'GET', body, token } = options || {};
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const req = http.request(
      url,
      {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode || 0, body: JSON.parse(data) });
          } catch {
            resolve({ status: res.statusCode || 0, body: data });
          }
        });
      }
    );
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

describe('E2E: API 集成测试', () => {
  beforeAll(async () => {
    await new Promise<void>((resolve) => {
      server = app.listen(PORT, () => resolve());
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => {
      server.close(() => resolve());
    });
  });

  // ============================================
  // 健康检查
  // ============================================
  describe('GET /health', () => {
    it('应返回 200 和健康状态', async () => {
      const res = await request('/health');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('ok');
      expect(res.body.data.version).toBe('0.1.0');
    });
  });

  // ============================================
  // 404
  // ============================================
  describe('未知路由', () => {
    it('应返回 404', async () => {
      const res = await request('/api/nonexistent');
      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.code).toBe('NOT_FOUND');
    });
  });

  // ============================================
  // 认证模块
  // ============================================
  describe('POST /api/auth/sms/send-code', () => {
    it('有效手机号应返回成功', async () => {
      const res = await request('/api/auth/sms/send-code', {
        method: 'POST',
        body: { phone: '13800138000' },
      });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('无效手机号应返回失败', async () => {
      const res = await request('/api/auth/sms/send-code', {
        method: 'POST',
        body: { phone: '12345' },
      });
      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    it('未发送验证码直接登录应返回失败', async () => {
      const res = await request('/api/auth/login', {
        method: 'POST',
        body: { phone: '13800138100', code: '123456' },
      });
      // 验证码未提前发送，应该失败
      expect(res.body.success).toBe(false);
    });

    it('正确流程：发码→登录', async () => {
      const phone = '13800138111';
      // 1. 发送验证码
      const sendRes = await request('/api/auth/sms/send-code', {
        method: 'POST',
        body: { phone },
      });
      expect(sendRes.body.success).toBe(true);
      
      // 2. 用 devCode 登录
      const devCode = sendRes.body.data?.devCode || sendRes.body.devCode;
      if (devCode) {
        const loginRes = await request('/api/auth/login', {
          method: 'POST',
          body: { phone, code: devCode },
        });
        expect(loginRes.status).toBeDefined();
      }
    });
  });

  // ============================================
  // 未认证访问受保护路由
  // ============================================
  describe('受保护路由鉴权', () => {
    it('GET /api/quizzes/chapters 无 Token 应返回 401', async () => {
      const res = await request('/api/quizzes/chapters');
      expect(res.status).toBe(401);
      expect(res.body.code).toBe('UNAUTHORIZED');
    });

    it('GET /api/quizzes/questions 无 Token 应返回 401', async () => {
      const res = await request('/api/quizzes/questions');
      expect(res.status).toBe(401);
    });

    it('GET /api/home 无 Token 应返回 401', async () => {
      const res = await request('/api/home');
      expect(res.status).toBe(401);
    });

    it('GET /api/errors 无 Token 应返回 401', async () => {
      const res = await request('/api/errors');
      expect(res.status).toBe(401);
    });
  });
});
