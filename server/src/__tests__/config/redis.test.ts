import { describe, it, expect, beforeEach, vi } from 'vitest';

beforeEach(() => {
  vi.resetModules();
  delete process.env.REDIS_URL;
  delete process.env.REDIS_CACHE_TTL;
  delete process.env.REDIS_KEY_PREFIX;
  delete process.env.REDIS_MAX_RETRIES;
  delete process.env.REDIS_RETRY_DELAY;
});

async function loadRedisConfig() {
  const mod = await import('../../config/redis.js');
  return mod.redisConfig;
}

describe('redisConfig', () => {
  it('应使用默认值当未设置环境变量时', async () => {
    const config = await loadRedisConfig();
    expect(config.url).toBe('redis://localhost:6379/0');
    expect(config.cacheTTL).toBe(604800); // 7天
    expect(config.keyPrefix).toBe('wushi:');
    expect(config.retry.maxRetries).toBe(3);
    expect(config.retry.retryDelayMs).toBe(1000);
  });

  it('应正确解析 REDIS_URL', async () => {
    process.env.REDIS_URL = 'redis://cache.prod:6380/1';
    const config = await loadRedisConfig();
    expect(config.url).toBe('redis://cache.prod:6380/1');
  });

  it('应正确解析缓存 TTL', async () => {
    process.env.REDIS_CACHE_TTL = '3600';
    const config = await loadRedisConfig();
    expect(config.cacheTTL).toBe(3600);
  });

  it('应正确解析 key 前缀', async () => {
    process.env.REDIS_KEY_PREFIX = 'prod:';
    const config = await loadRedisConfig();
    expect(config.keyPrefix).toBe('prod:');
  });

  it('应正确解析重试配置', async () => {
    process.env.REDIS_MAX_RETRIES = '5';
    process.env.REDIS_RETRY_DELAY = '2000';
    const config = await loadRedisConfig();
    expect(config.retry.maxRetries).toBe(5);
    expect(config.retry.retryDelayMs).toBe(2000);
  });
});
