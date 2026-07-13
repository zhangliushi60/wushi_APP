/**
 * Redis缓存读写层
 * 
 * 用于缓存AI生成的解析结果：
 * - TTL = 7天（高频考点的AI解析可长期复用）
 * - key策略: ai:explain:{questionId}:{modelHash}
 * - 支持预生成（后台批量写入高频题目的解析到Redis）
 * - 命中统计（用于评估缓存效率）
 */
import { Redis } from 'ioredis';
import { redisConfig } from '../config/index.js';

// Redis客户端实例（懒加载）
let redisClient: Redis | null = null;

function getRedis(): Redis {
  if (!redisClient) {
    // ioredis 支持直接使用 URL 连接
    redisClient = new Redis(redisConfig.url, {
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      lazyConnect: false,
    });

    redisClient.on('connect', () => console.log('[Cache] Redis 已连接'));
    redisClient.on('error', (err) => console.warn('[Cache] Redis 错误:', err.message));
  }
  return redisClient;
}

/** 缓存key前缀 */
const CACHE_PREFIX = 'wushi:ai:explain:';
/** 默认TTL 7天（秒） */
const DEFAULT_TTL = 60 * 60 * 24 * 7;

export interface CacheEntry<T> {
  data: T;
  model: string;
  createdAt: Date;
  hitCount: number;
}

export class AICache {

  /**
   * 获取缓存
   */
  async get<T>(questionId: string): Promise<CacheEntry<T> | null> {
    try {
      const redis = getRedis();
      const raw = await redis.get(`${CACHE_PREFIX}${questionId}`);
      
      if (raw) {
        const entry = JSON.parse(raw);
        entry.hitCount += 1; // 增加命中计数
        // 异步更新hitCount（不阻塞主流程）
        this.updateHitCount(questionId, entry.hitCount).catch(() => {});
        
        return entry as CacheEntry<T>;
      }
      
      return null;
    } catch (e) {
      console.error('Redis读取失败:', e);
      return null; // 缓存失败不阻塞业务
    }
  }

  /**
   * 写入缓存
   */
  async set<T>(
    questionId: string,
    data: T,
    model: string = 'unknown',
    ttlSeconds: number = DEFAULT_TTL
  ): Promise<void> {
    try {
      const redis = getRedis();
      const entry: CacheEntry<T> = {
        data,
        model,
        createdAt: new Date(),
        hitCount: 0,
      };
      
      await redis.set(
        `${CACHE_PREFIX}${questionId}`,
        JSON.stringify(entry),
        'EX',
        ttlSeconds
      );
    } catch (e) {
      console.error('Redis写入失败:', e); // 不抛出异常，允许降级运行
    }
  }

  /**
   * 删除缓存
   */
  async delete(questionId: string): Promise<void> {
    try {
      await getRedis().del(`${CACHE_PREFIX}${questionId}`);
    } catch (e) { /* ignore */ }
  }

  /**
   * 批量预生成缓存写入（后台任务用）
   */
  async batchSet<T>(
    entries: Array<{ questionId: string; data: T; model: string }>
  ): Promise<{ success: number; failed: number }> {
    let success = 0, failed = 0;

    for (const entry of entries) {
      try {
        await this.set(entry.questionId, entry.data, entry.model);
        success++;
      } catch { failed++; }
    }

    return { success, failed };
  }

  /**
   * 获取缓存统计信息
   */
  async getStats(): Promise<{
    totalKeys: number;
    sampleKeys: string[];
  }> {
    try {
      const redis = getRedis();
      const keys = await redis.keys(`${CACHE_PREFIX}*`);
      return { totalKeys: keys.length, sampleKeys: keys.slice(0, 10) };
    } catch (e) {
      return { totalKeys: 0, sampleKeys: [] };
    }
  }

  /** 内部方法：异步更新命中计数 */
  private async updateHitCount(questionId: string, count: number): Promise<void> {
    try {
      const raw = await getRedis().get(`${CACHE_PREFIX}${questionId}`);
      if (raw) {
        const entry = JSON.parse(raw);
        entry.hitCount = count;
        await getRedis().set(
          `${CACHE_PREFIX}${questionId}`,
          JSON.stringify(entry),
          'EX', DEFAULT_TTL, 'XX'
        ); // XX: 仅在key存在时设置
      }
    } catch {/* ignore */}
  }
}

export default new AICache();
