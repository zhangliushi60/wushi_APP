/**
 * AI深度解析 Hook
 * 
 * 管理AI解析的完整生命周期：
 * - 请求状态（idle/loading/streaming/done/error）
 * - 流式内容累积
 * - 打字机展示效果
 * - 错误处理和重试
 * - 自动取消（组件卸载时AbortController）
 */
import { useState, useRef, useCallback, useEffect } from 'react';
import aiService from '../services/aiService';

export type AIStatus = 'idle' | 'loading' | 'streaming' | 'done' | 'error';

interface UseAIExplanationOptions {
  /** 初始内容（缓存命中时的预填） */
  initialContent?: string;
}

export function useAIExplanation(options: UseAIExplanationOptions = {}) {
  const { initialContent = '' } = options;

  // 状态
  const [status, setStatus] = useState<AIStatus>('idle');
  const [content, setContent] = useState(initialContent);
  const [error, setError] = useState<string | null>(null);
  const [model, setModel] = useState<string>('');

  // 引用
  const abortRef = useRef<AbortController | null>(null);
  const contentRef = useRef(initialContent); // 用于流式拼接

  // 重置状态
  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStatus('idle');
    setContent('');
    contentRef.current = '';
    setError(null);
    setModel('');
  }, []);

  // 发起AI解析请求
  const request = useCallback(async (questionId: string, userAnswer?: string) => {
    // 取消上一个请求
    if (abortRef.current) {
      abortRef.current.abort();
    }

    // 创建新的AbortController
    const controller = new AbortController();
    abortRef.current = controller;

    // 设置加载态
    setStatus('loading');
    setError(null);

    try {
      await aiService.getSSEExplanation({
        questionId,
        userAnswer,
        signal: controller.signal,
        onChunk: (text) => {
          setStatus('streaming');
          contentRef.current += text;
          setContent(contentRef.current);
        },
        onDone: () => {
          setStatus('done');
          abortRef.current = null;
        },
        onError: (errMessage) => {
          setStatus('error');
          setError(errMessage);
          abortRef.current = null;
        },
      });
    } catch (e: any) {
      if (e.name === 'AbortError') return; // 被取消不报错
      
      setStatus('error');
      setError(e.message || '请求失败');
      abortRef.current = null;
    }
  }, []);

  // 组件卸载时自动取消
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  return {
    /** 状态: idle/loading/streaming/done/error */
    status,
    
    /** 累积的完整内容 */
    content,
    
    /** 错误信息（仅error状态有值） */
    error,
    
    /** 使用的模型名称 */
    model,
    
    /** 是否正在加载或流式输出中 */
    isLoading: status === 'loading' || status === 'streaming',
    
    /** 是否完成 */
    isDone: status === 'done',
    
    /** 发起解析请求 */
    request,
    
    /** 重置所有状态 */
    reset,
  };
}

export default useAIExplanation;
