import jwt from 'jsonwebtoken';
import { jwtConfig } from '../config/index.js';

export interface JwtPayload {
  id: string;
  phone: string;
  memberType: string;
  memberExpireAt: Date | null;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

/**
 * JWT工具函数集合
 */
export const jwtUtils = {
  /**
   * 生成Access Token + Refresh Token对
   */
  generateTokens(payload: Omit<JwtPayload, 'memberExpireAt'> & { memberExpireAt?: Date | null }): TokenPair {
    const accessToken = jwt.sign(
      payload,
      jwtConfig.accessSecret,
      { expiresIn: jwtConfig.accessExpiresIn }
    );

    const refreshToken = jwt.sign(
      { id: payload.id, type: 'refresh' },
      jwtConfig.refreshSecret,
      { expiresIn: jwtConfig.refreshExpiresIn }
    );

    return { accessToken, refreshToken };
  },

  /**
   * 验证Access Token并返回解码后的payload
   */
  verifyAccessToken(token: string): JwtPayload | null {
    try {
      return jwt.verify(token, jwtConfig.accessSecret) as JwtPayload;
    } catch {
      return null;
    }
  },

  /**
   * 验证Refresh Token并返回用户ID
   */
  verifyRefreshToken(token: string): string | null {
    try {
      const decoded = jwt.verify(token, jwtConfig.refreshSecret) as { id: string; type: string };
      return decoded.type === 'refresh' ? decoded.id : null;
    } catch {
      return null;
    }
  },
};
