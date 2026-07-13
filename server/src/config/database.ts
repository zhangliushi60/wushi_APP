import dotenv from 'dotenv';
dotenv.config();

/**
 * 数据库配置
 *
 * 支持 MySQL（通过 Prisma）连接。生产环境可通过环境变量覆盖所有连接参数。
 * 
 * 对应环境变量：
 * - DATABASE_URL          Prisma 连接串（已包含主机/端口/用户名/密码/库名）
 * - DB_POOL_MIN           连接池最小连接数（默认 2）
 * - DB_POOL_MAX           连接池最大连接数（默认 10）
 * - DB_CONNECTION_TIMEOUT 获取连接超时 ms（默认 10000）
 * - DB_IDLE_TIMEOUT       空闲连接超时 ms（默认 30000）
 */

export interface DatabaseConfig {
  /** Prisma 连接 URL */
  url: string;
  /** 连接池配置 */
  pool: {
    min: number;
    max: number;
  };
  /** 连接超时（毫秒） */
  connectionTimeout: number;
  /** 空闲超时（毫秒） */
  idleTimeout: number;
}

export const databaseConfig: DatabaseConfig = {
  url: process.env.DATABASE_URL || 'mysql://root:password@localhost:3306/wushi_dev',

  pool: {
    min: Math.max(1, parseInt(process.env.DB_POOL_MIN || '2', 10)),
    max: Math.max(1, parseInt(process.env.DB_POOL_MAX || '10', 10)),
  },

  connectionTimeout: parseInt(process.env.DB_CONNECTION_TIMEOUT || '10000', 10),
  idleTimeout: parseInt(process.env.DB_IDLE_TIMEOUT || '30000', 10),
};

export default databaseConfig;
