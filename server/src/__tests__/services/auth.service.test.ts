import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock PrismaClient
vi.mock('@prisma/client', () => {
  const mockPrisma = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    question: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
    },
    userAnswer: {
      create: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      groupBy: vi.fn(),
      count: vi.fn(),
    },
    errorBook: {
      upsert: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
      groupBy: vi.fn(),
    },
    aiExplanation: {
      findUnique: vi.fn(),
    },
    $transaction: vi.fn((fn: any) => fn(mockPrisma)),
  };
  return {
    PrismaClient: vi.fn(() => mockPrisma),
    default: { PrismaClient: vi.fn(() => mockPrisma) },
    mockPrisma,
  };
});

// Mock jwt/lib/logger
vi.mock('../../lib/jwt.js', () => ({
  jwtUtils: {
    generateTokens: vi.fn((p: any) => ({
      accessToken: `access_${p.id}`,
      refreshToken: `refresh_${p.id}`,
    })),
    verifyRefreshToken: vi.fn((t: string) => {
      if (t === 'valid_refresh') return 'u1';
      return null;
    }),
  },
}));

vi.mock('../../lib/logger.js', () => ({
  default: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
  },
  logger: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
  },
}));

// 延迟导入通过 mock 工厂，所以这里用动态 import 包裹
let mockPrisma: any;
let authService: any;

async function loadService() {
  const prismaMock = await import('@prisma/client');
  mockPrisma = (prismaMock as any).mockPrisma;
  const mod = await import('../../services/auth.service.js');
  authService = mod.authService;
}

describe('AuthService', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    await loadService();
  });

  describe('sendVerificationCode', () => {
    it('非法手机号格式应拒绝', async () => {
      const result = await authService.sendVerificationCode('12345');
      expect(result.success).toBe(false);
      expect(result.message).toBe('请输入正确的手机号');
    });

    it('正确格式手机号应发送成功并返回 devCode', async () => {
      const result = await authService.sendVerificationCode('13800138000');
      expect(result.success).toBe(true);
      expect(result.message).toBe('验证码已发送');
      expect(result.devCode).toMatch(/^\d{6}$/);
    });
  });

  describe('login', () => {
    it('手机号格式错误应拒绝', async () => {
      const result = await authService.login('123', '123456');
      expect(result.success).toBe(false);
      expect(result.message).toBe('请输入正确的手机号');
    });

    it('未获取验证码直接登录应提示', async () => {
      const result = await authService.login('13800138001', '123456');
      expect(result.success).toBe(false);
      expect(result.message).toBe('请先获取验证码');
    });

    it('验证码错误应提示', async () => {
      // 先发一个验证码
      await authService.sendVerificationCode('13800138002');
      // 用错误的验证码登录
      const result = await authService.login('13800138002', '000000');
      expect(result.success).toBe(false);
      expect(result.message).toBe('验证码错误');
    });

    it('正确手机号+正确验证码应登录成功创建新用户', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.user.create.mockResolvedValue({
        id: 'new_user_01',
        phone: '13800138003',
        nickname: '备考同学8003',
        avatar: null,
        memberType: 'FREE',
        memberExpireAt: null,
        trialStartedAt: null,
        createdAt: new Date(),
      });

      // 先发验证码
      const sendResult = await authService.sendVerificationCode('13800138003');
      const code = sendResult.devCode!;

      const result = await authService.login('13800138003', code);
      expect(result.success).toBe(true);
      expect(result.message).toBe('登录成功');
      expect(result.data!.accessToken).toBeTruthy();
      expect(result.data!.user.memberType).toBe('FREE');
      expect(result.data!.user.isMember).toBe(false);
    });
  });

  describe('refreshTokens', () => {
    it('空 token 应拒绝', async () => {
      const result = await authService.refreshTokens('');
      expect(result.success).toBe(false);
      expect(result.message).toBe('缺少刷新令牌');
    });

    it('无效 token 应拒绝', async () => {
      const result = await authService.refreshTokens('invalid');
      expect(result.success).toBe(false);
      expect(result.message).toBe('刷新令牌无效或已过期，请重新登录');
    });
  });

  describe('logout', () => {
    it('应返回成功', async () => {
      const result = await authService.logout('u1');
      expect(result.success).toBe(true);
      expect(result.message).toBe('已退出登录');
    });
  });
});
