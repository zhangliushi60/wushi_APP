/**
 * OpenAI GPT-4o-mini 适配器
 *
 * 作为 DeepSeek 超时/失败时的降级备选模型。
 * 复用 OpenAI 官方 SDK，与 DeepSeek 适配器共享 IAIAdapter 接口。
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

/**
 * OpenAI 适配器
 *
 * 流式实现复用共享的 doStream 工具函数，
 * 与 DeepSeek 适配器共享 IAIAdapter 接口。
 */
export class OpenAIAdapter implements IAIAdapter {
  readonly name = 'openai';
  readonly model: string;
  readonly isAvailable: boolean;

  private client: OpenAI | null = null;

  constructor() {
    const cfg = aiConfig.openai;
    this.model = cfg.model || 'gpt-4o-mini';
    this.isAvailable = !!cfg.apiKey;

    if (this.isAvailable) {
      try {
        this.client = new OpenAI({
          apiKey: cfg.apiKey,
          baseURL: cfg.baseUrl || 'https://api.openai.com/v1',
          timeout: 30000,
        });
        logger.info('[AI] OpenAI 适配器已就绪');
      } catch (e) {
        logger.error('[AI] OpenAI 适配器初始化失败', e);
      }
    } else {
      logger.warn('[AI] 未配置 OPENAI_API_KEY，OpenAI 降级备选不可用');
    }
  }

  /**
   * 非流式调用
   */
  async complete(options: AICompletionOptions): Promise<AICompletionResult> {
    const { messages, temperature = 0.7, maxTokens = 2000, timeoutMs = 30000 } = options;

    if (!this.client) throw new Error('OpenAI 客户端未初始化');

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
      logger.error('[AI] OpenAI 调用失败', { error: e.message });
      throw new Error(`OpenAI 调用失败: ${e.message}`);
    }
  }

  /**
   * SSE 流式调用（复用共享 doStream 工具）
   */
  async streamComplete(options: AICompletionOptions, callback: StreamCallback): Promise<void> {
    const { messages, temperature = 0.7, maxTokens = 2000, timeoutMs = 60000 } = options;

    if (!this.client) throw new Error('OpenAI 客户端未初始化');

    try {
      await doStream(this.client, this.model, messages, temperature, maxTokens, callback, timeoutMs);
    } catch (e: any) {
      logger.error('[AI] OpenAI 流式失败', { error: e.message });
      throw new Error(`OpenAI 流式失败: ${e.message}`);
    }
  }

  /**
   * 超时 Promise
   */
  private timeout(ms: number): Promise<never> {
    return new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`请求超时 (${ms}ms)`)), ms),
    );
  }
}

export default OpenAIAdapter;
