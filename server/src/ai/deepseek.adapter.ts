/**
 * DeepSeek V3 适配器
 *
 * DeepSeek API 兼容 OpenAI SDK，作为主力解析模型使用。
 * 通过 IAIAdapter 接口与 OpenAI 适配器互换，
 * 由 AIClient 编排主备降级。
 */
import { OpenAI } from 'openai';
import { aiConfig } from '../config/index.js';
import logger from '../lib/logger.js';
import { doStream } from './stream.js';
import type {
  IAIAdapter,
  AICompletionOptions,
  AICompletionResult,
  StreamCallback,
} from './types.js';

export class DeepSeekAdapter implements IAIAdapter {
  readonly name = 'deepseek';
  readonly model: string;
  readonly isAvailable: boolean;

  private client: OpenAI | null = null;

  constructor() {
    const cfg = aiConfig.deepseek;
    this.model = cfg.model || 'deepseek-chat';
    this.isAvailable = !!cfg.apiKey;

    if (this.isAvailable) {
      try {
        this.client = new OpenAI({
          apiKey: cfg.apiKey,
          baseURL: cfg.baseUrl || 'https://api.deepseek.com/v1',
          timeout: 30000,
        });
        logger.info('[AI] DeepSeek 适配器已就绪');
      } catch (e) {
        logger.error('[AI] DeepSeek 适配器初始化失败', e);
      }
    } else {
      logger.warn('[AI] 未配置 DEEPSEEK_API_KEY，DeepSeek 适配器不可用');
    }
  }

  /**
   * 非流式调用（用于缓存预生成等场景）
   */
  async complete(options: AICompletionOptions): Promise<AICompletionResult> {
    const { messages, temperature = 0.7, maxTokens = 2000, timeoutMs = 30000 } = options;

    if (!this.client) throw new Error('DeepSeek 客户端未初始化');

    try {
      const result = await Promise.race([
        this.client.chat.completions.create({
          model: this.model,
          messages,
          temperature,
          max_tokens: maxTokens,
          response_format: { type: 'json_object' },
        }),
        this.timeout(timeoutMs),
      ]);

      const usage = result.usage;

      return {
        content: result.choices[0]?.message?.content || '',
        model: result.model || this.model,
        usage: usage
          ? { promptTokens: usage.prompt_tokens, completionTokens: usage.completion_tokens, totalTokens: usage.total_tokens }
          : undefined,
      };
    } catch (e: any) {
      logger.error('[AI] DeepSeek 调用失败', { error: e.message });
      throw new Error(`DeepSeek 调用失败: ${e.message}`);
    }
  }

  /**
   * SSE 流式调用
   */
  async streamComplete(options: AICompletionOptions, callback: StreamCallback): Promise<void> {
    const { messages, temperature = 0.7, maxTokens = 2000, timeoutMs = 60000 } = options;

    if (!this.client) throw new Error('DeepSeek 客户端未初始化');

    try {
      await doStream(this.client, this.model, messages, temperature, maxTokens, callback, timeoutMs);
    } catch (e: any) {
      logger.error('[AI] DeepSeek 流式失败', { error: e.message });
      throw new Error(`DeepSeek 流式失败: ${e.message}`);
    }
  }

  // ============================================
  // 私有方法
  // ============================================

  /**
   * 超时 Promise
   */
  private timeout(ms: number): Promise<never> {
    return new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`请求超时 (${ms}ms)`)), ms),
    );
  }
}

export default DeepSeekAdapter;
