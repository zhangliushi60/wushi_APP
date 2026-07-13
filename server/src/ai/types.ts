/**
 * AI 模块共享类型定义
 *
 * 所有适配器和客户端公用此文件中的类型。
 */

/** 聊天消息 */
export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/** AI 完成请求选项 */
export interface AICompletionOptions {
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
  timeoutMs?: number;
}

/** SSE 流式输出的单个 chunk */
export interface AIStreamChunk {
  content: string;
  isDone: boolean;
  model: string;
}

/** 非流式完成的返回结果 */
export interface AICompletionResult {
  content: string;
  model: string;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
}

/** 流式回调函数 */
export type StreamCallback = (chunk: AIStreamChunk) => void;

/**
 * AI 适配器统一接口
 *
 * 所有模型适配器（DeepSeek、OpenAI 等）均实现此接口，
 * 由 AIClient 负责编排和降级。
 */
export interface IAIAdapter {
  /** 适配器名称（用于日志标识） */
  readonly name: string;
  /** 当前使用的模型名称 */
  readonly model: string;
  /** 是否可用（API Key 已配置） */
  readonly isAvailable: boolean;

  /** 非流式调用（用于缓存预生成） */
  complete(options: AICompletionOptions): Promise<AICompletionResult>;

  /** SSE 流式调用（打字机效果，逐 chunk 回调） */
  streamComplete(options: AICompletionOptions, callback: StreamCallback): Promise<void>;
}
