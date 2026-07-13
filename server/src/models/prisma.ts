/**
 * 共享 PrismaClient 实例
 *
 * 所有 model 和服务层共用一个 PrismaClient 实例，
 * 避免每个文件各自 new PrismaClient() 导致的连接池浪费。
 */

import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development'
      ? ['warn', 'error']
      : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
