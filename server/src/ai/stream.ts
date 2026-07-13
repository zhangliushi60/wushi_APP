/**
 * AI 流式请求共享工具
 *
 * 所有适配器的流式调用逻辑完全一致（OpenAI 兼容 SDK），
 * 抽取到此文件避免代码重复。
 */
import { OpenAI } from 'openai';
import type { ChatMessage, StreamCallback } from './types.js';

/**
 * 执行一次 SSE 流式请求
 *
 * @param client    OpenAI 客户端实例
 * @param model     模型名称
 * @param messages  消息数组
 * @param temperature 温度参数
 * @param maxTokens 最大 token 数
 * @param callback  逐 chunk 回调
 * @param timeoutMs 超时毫秒
 */
export async function doStream(
  client: OpenAI,
  model: string,
  messages: ChatMessage[],
  temperature: number,
  maxTokens: number,
  callback: StreamCallback,
  timeoutMs: number,
): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | null = null;

  try {
    timer = setTimeout(() => {
      throw new Error(`流式请求超时 (${timeoutMs}ms)`);
    }, timeoutMs);

    const stream = await client.chat.completions.create({
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
      stream: true,
    });

    for await (const chunk of stream) {
      const delta = (chunk.choices[0]?.delta?.content as string) || '';
      if (delta) {
        callback({ content: delta, isDone: false, model });
      }
    }

    callback({ content: '', isDone: true, model });
  } finally {
    if (timer) clearTimeout(timer);
  }
}
