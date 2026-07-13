import { describe, it, expect, beforeEach, vi } from 'vitest';

beforeEach(() => {
  vi.resetModules();
  process.env.JWT_ACCESS_SECRET = 'wushi-test-access-secret-key-minimum-32chars!!';
  process.env.JWT_REFRESH_SECRET = 'wushi-test-refresh-secret-key-minimum-32chars!!';
  process.env.JWT_ACCESS_EXPIRES_IN = '15m';
  process.env.JWT_REFRESH_EXPIRES_IN = '7d';
});

async function loadJwtUtils() {
  const mod = await import('../../lib/jwt.js');
  return mod.jwtUtils;
}

const testPayload = {
  id: 'user_abc123',
  phone: '13800138000',
  memberType: 'FREE',
};

describe('jwtUtils', () => {
  describe('generateTokens', () => {
    it('应生成 accessToken 和 refreshToken', async () => {
      const jwt = await loadJwtUtils();
      const tokens = jwt.generateTokens(testPayload);
      expect(tokens.accessToken).toBeTruthy();
      expect(tokens.refreshToken).toBeTruthy();
      expect(typeof tokens.accessToken).toBe('string');
      expect(typeof tokens.refreshToken).toBe('string');
    });

    it('每次生成的 token 应不同（含时间戳）', async () => {
      const jwt = await loadJwtUtils();
      const t1 = jwt.generateTokens(testPayload);
      // iat 是秒级精度，mock +1s 确保时间不同
      const realNow = Date.now;
      try {
        const later = Date.now() + 2000;
        vi.spyOn(Date, 'now').mockReturnValue(later);
        const t2 = jwt.generateTokens(testPayload);
        expect(t1.accessToken).not.toBe(t2.accessToken);
      } finally {
        Date.now = realNow;
      }
    });
  });

  describe('verifyAccessToken', () => {
    it('应成功解析有效 token', async () => {
      const jwt = await loadJwtUtils();
      const tokens = jwt.generateTokens(testPayload);
      const decoded = jwt.verifyAccessToken(tokens.accessToken);
      expect(decoded).not.toBeNull();
      expect(decoded!.id).toBe('user_abc123');
      expect(decoded!.phone).toBe('13800138000');
      expect(decoded!.memberType).toBe('FREE');
    });

    it('无效 token 应返回 null', async () => {
      const jwt = await loadJwtUtils();
      const result = jwt.verifyAccessToken('invalid.token.here');
      expect(result).toBeNull();
    });

    it('空字符串应返回 null', async () => {
      const jwt = await loadJwtUtils();
      const result = jwt.verifyAccessToken('');
      expect(result).toBeNull();
    });
  });

  describe('verifyRefreshToken', () => {
    it('应成功解析有效 refresh token 并返回用户 ID', async () => {
      const jwt = await loadJwtUtils();
      const tokens = jwt.generateTokens(testPayload);
      const userId = jwt.verifyRefreshToken(tokens.refreshToken);
      expect(userId).toBe('user_abc123');
    });

    it('access token 用作 refresh 校验应返回 null（type 不匹配）', async () => {
      const jwt = await loadJwtUtils();
      const tokens = jwt.generateTokens(testPayload);
      // access token 没有 type: 'refresh' 字段
      const userId = jwt.verifyRefreshToken(tokens.accessToken);
      expect(userId).toBeNull();
    });

    it('无效 token 应返回 null', async () => {
      const jwt = await loadJwtUtils();
      const result = jwt.verifyRefreshToken('bad.refresh.token');
      expect(result).toBeNull();
    });
  });
});
