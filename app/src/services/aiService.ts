/**
 * AI解析服务 - SSE流式接收
 * 
 * 封装SSE流式请求：
 * - 使用 fetch + ReadableStream 接收流式数据
 * - 打字机效果逐字回调
 * - 自动处理连接断开
 */
import { ApiEndpoints } from '../constants/apiEndpoints';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface AISSEEvent {
  content?: string;
  model?: string;
  error?: string;
}

type OnChunkCallback = (text: string) => void;
type OnDoneCallback = () => void;
type OnErrorCallback = (error: string) => void;

interface StreamOptions {
  questionId: string;
  userAnswer?: string;
  onChunk: OnChunkCallback;
  onDone?: OnDoneCallback;
  onError?: OnErrorCallback;
  signal?: AbortSignal;
}

/**
 * 获取SSE流式AI解析
 * 使用 fetch + ReadableStream 实现真正的流式接收
 */
export async function getSSEExplanation(options: StreamOptions): Promise<void> {
  const { questionId, userAnswer, onChunk, onDone, onError, signal } = options;

  try {
    const token = await AsyncStorage.getItem('access_token');

    const response = await fetch(`${ApiEndpoints.base}${ApiEndpoints.ai.explain}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: token ? `Bearer ${token}` : '',
        Accept: 'text/event-stream',
      },
      body: JSON.stringify({ questionId, userAnswer }),
      signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    if (!response.body) {
      throw new Error('Response body is null');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // SSE 事件以 \n\n 分隔
      const events = buffer.split('\n\n');
      buffer = events.pop() || '';

      for (const event of events) {
        const trimmed = event.trim();
        if (!trimmed) continue;

        const dataLine = trimmed.split('\n').find(line => line.startsWith('data:'));
        if (!dataLine) continue;

        const jsonStr = dataLine.substring(5).trim();
        if (jsonStr === '[DONE]') {
          onDone?.();
          return;
        }

        try {
          const parsed: AISSEEvent = JSON.parse(jsonStr);
          if (parsed.content && !parsed.error) {
            onChunk(parsed.content);
          } else if (parsed.error) {
            onError?.(parsed.error);
            return;
          }
        } catch {
          // 忽略无法解析的 data 行
        }
      }
    }

    onDone?.();
  } catch (error: any) {
    if (error.name === 'AbortError' || error.code === 'ERR_CANCELED') {
      return; // 用户主动取消，无需报错
    }
    console.error('[AI] 请求失败:', error.message || error);
    onError?.(error.message || 'AI服务暂时不可用');
  }
}

/**
 * 检查后端是否已有该题目的AI解析缓存
 * 缓存命中时可直接返回，避免重新走SSE流式生成
 */
export async function checkAICacheExists(questionId: string): Promise<boolean> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3000);

  try {
    const token = await AsyncStorage.getItem('access_token');
    const url = `${ApiEndpoints.base}${ApiEndpoints.ai.checkCache}?questionId=${encodeURIComponent(questionId)}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: token ? `Bearer ${token}` : '',
      },
      signal: controller.signal,
    });

    if (!response.ok) return false;
    const data = await response.json();
    return data?.cached === true || data?.data?.cached === true;
  } catch {
    // 网络异常/超时：保守处理，返回false走实时生成
    return false;
  } finally {
    clearTimeout(timeoutId);
  }
}

export default { getSSEExplanation, checkAICacheExists };
