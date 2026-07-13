import dotenv from 'dotenv';
dotenv.config();

/**
 * Redis 配置
 *
 * 用于 AI 解析缓存、Session 存储、限流计数等场景。
 *
 * 对应环境变量：
 * - REDIS_URL              Redis 连接地址（redis://user:pass@host:port/db）
 * - REDIS_CACHE_TTL         缓存默认 TTL（秒），默认 604800 = 7天
 * - REDIS_KEY_PREFIX        全局 key 前缀，默认 'wushi:'
 * - REDIS_MAX_RETRIES       连接重试次数，默认 3
 * - REDIS_RETRY_DELAY       重试间隔 ms，默认 1000
 */
export interface RedisConfig {
  /** Redis 连接地址 */
  url: string;
  /** 默认缓存 TTL（秒） */
  cacheTTL: number;
  /** 全局 key 前缀 */
  keyPrefix: string;
  /** 重试配置 */
  retry: {
    maxRetries: number;
    retryDelayMs: number;
  };
}

export const redisConfig: RedisConfig = {
  url: process.env.REDIS_URL || 'redis://localhost:6379/0',

  cacheTTL: parseInt(process.env.REDIS_CACHE_TTL || '604800', 10),

  keyPrefix: process.env.REDIS_KEY_PREFIX || 'wushi:',

  retry: {
    maxRetries: parseInt(process.env.REDIS_MAX_RETRIES || '3', 10),
    retryDelayMs: parseInt(process.env.REDIS_RETRY_DELAY || '1000', 10),
  },
};

export default redisConfig;
