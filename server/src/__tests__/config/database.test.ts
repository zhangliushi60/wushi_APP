import { describe, it, expect, beforeEach, vi } from 'vitest';

// 每个测试重置环境变量
beforeEach(() => {
  vi.resetModules();
  delete process.env.DATABASE_URL;
  delete process.env.DB_POOL_MIN;
  delete process.env.DB_POOL_MAX;
  delete process.env.DB_CONNECTION_TIMEOUT;
  delete process.env.DB_IDLE_TIMEOUT;
});

async function loadDatabaseConfig() {
  const mod = await import('../../config/database.js');
  return mod.databaseConfig;
}

describe('databaseConfig', () => {
  it('应使用默认值当未设置环境变量时', async () => {
    const config = await loadDatabaseConfig();
    expect(config.url).toBe('mysql://root:password@localhost:3306/wushi_dev');
    expect(config.pool.min).toBe(2);
    expect(config.pool.max).toBe(10);
    expect(config.connectionTimeout).toBe(10000);
    expect(config.idleTimeout).toBe(30000);
  });

  it('应正确解析 DATABASE_URL', async () => {
    process.env.DATABASE_URL = 'mysql://prod:pass@prod-db:3306/wushi_prod';
    const config = await loadDatabaseConfig();
    expect(config.url).toBe('mysql://prod:pass@prod-db:3306/wushi_prod');
  });

  it('应正确解析连接池参数', async () => {
    process.env.DB_POOL_MIN = '5';
    process.env.DB_POOL_MAX = '50';
    const config = await loadDatabaseConfig();
    expect(config.pool.min).toBe(5);
    expect(config.pool.max).toBe(50);
  });

  it('连接池最小值不能低于 1', async () => {
    process.env.DB_POOL_MIN = '0';
    process.env.DB_POOL_MAX = '0';
    const config = await loadDatabaseConfig();
    expect(config.pool.min).toBe(1);
    expect(config.pool.max).toBe(1);
  });

  it('应正确解析超时参数', async () => {
    process.env.DB_CONNECTION_TIMEOUT = '20000';
    process.env.DB_IDLE_TIMEOUT = '60000';
    const config = await loadDatabaseConfig();
    expect(config.connectionTimeout).toBe(20000);
    expect(config.idleTimeout).toBe(60000);
  });
});
