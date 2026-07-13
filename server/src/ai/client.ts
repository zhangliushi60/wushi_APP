/**
 * AI客户端统一接口 (AIClient)
 *
 * 编排层：持有 DeepSeek（主力）和 OpenAI（备选）两个适配器，
 * 提供主备自动降级 + 统一调用入口。
 *
 * 降级策略：
 *   1. 优先调用 DeepSeek（主力模型）
 *   2. DeepSeek 超时/失败 → 自动切换 OpenAI (GPT-4o-mini)
 *   3. OpenAI 也失败 → 抛出错误，由上层 ai.service 返回兜底解析
 *
 * 对外接口保持完全兼容：AIClient.complete() / AIClient.streamComplete()
 */
import { DeepSeekAdapter } from './deepseek.adapter.js';
import { OpenAIAdapter } from './openai.adapter.js';
import logger from '../lib/logger.js';
import type {
  IAIAdapter,
  ChatMessage,
  AICompletionOptions,
  AICompletionResult,
  AIStreamChunk,
  StreamCallback,
} from './types.js';

// 重新导出类型，保持原有 import 路径兼容
export type { ChatMessage, AICompletionOptions, AIStreamChunk, AICompletionResult, StreamCallback };

class AIClient {
  private primary: DeepSeekAdapter;
  private fallback: OpenAIAdapter;

  constructor() {
    this.primary = new DeepSeekAdapter();
    this.fallback = new OpenAIAdapter();
  }

  // ============================================
  // 公开方法（与旧版 client.ts 完全兼容）
  // ============================================

  /**
   * 非流式调用（缓存预生成用）
   *
   * 降级链：DeepSeek → OpenAI → throw Error
   */
  async complete(options: AICompletionOptions): Promise<AICompletionResult> {
    // 1. 尝试主力模型
    if (this.primary.isAvailable) {
      try {
        const result = await this.primary.complete(options);
        logger.info('[AI] 主力模型调用成功', { model: result.model });
        return result;
      } catch (e: any) {
        logger.warn('[AI] 主力模型失败，尝试降级', { primaryError: e.message });
      }
    }

    // 2. 降级备选模型
    if (this.fallback.isAvailable) {
      try {
        const result = await this.fallback.complete(options);
        logger.info('[AI] 降级模型调用成功', { model: result.model });
        return result;
      } catch (e: any) {
        logger.error('[AI] 降级模型也失败', { fallbackError: e.message });
      }
    }

    // 3. 全部失败
    throw new Error('所有 AI 模型调用失败，请检查 API Key 配置');
  }

  /**
   * SSE 流式调用（打字机效果）
   *
   * 降级链：DeepSeek → OpenAI → throw Error
   */
  async streamComplete(options: AICompletionOptions, onChunk: StreamCallback): Promise<void> {
    // 1. 尝试主力模型
    if (this.primary.isAvailable) {
      try {
        await this.primary.streamComplete(options, onChunk);
        logger.info('[AI] 主力模型流式调用成功');
        return;
      } catch (e: any) {
        logger.warn('[AI] 主力模型流式失败，尝试降级', { primaryError: e.message });
      }
    }

    // 2. 降级备选模型
    if (this.fallback.isAvailable) {
      try {
        await this.fallback.streamComplete(options, onChunk);
        logger.info('[AI] 降级模型流式调用成功');
        return;
      } catch (e: any) {
        logger.error('[AI] 降级模型流式也失败', { fallbackError: e.message });
      }
    }

    // 3. 全部失败
    throw new Error('所有 AI 模型流式调用失败，请检查 API Key 配置');
  }

  /**
   * 检查是否有至少一个模型可用
   */
  get isAnyAvailable(): boolean {
    return this.primary.isAvailable || this.fallback.isAvailable;
  }

  /**
   * 获取当前可用模型的摘要信息
   */
  getStatus(): { primary: string | null; fallback: string | null } {
    return {
      primary: this.primary.isAvailable ? this.primary.model : null,
      fallback: this.fallback.isAvailable ? this.fallback.model : null,
    };
  }
}

// 单例导出（与旧版兼容）
export default new AIClient();
