/**
 * Axios HTTP客户端实例
 * 统一处理：BaseURL、Token注入、错误拦截、SSE流式请求支持
 */
import axios, { AxiosInstance, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApiEndpoints } from '../constants/apiEndpoints';
import { authEvents } from './authEvents';

const apiClient: AxiosInstance = axios.create({
  baseURL: ApiEndpoints.base,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// ============================================
// 请求拦截器 - 自动注入Token
// ============================================
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.warn('[API] Token读取失败:', error);
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ============================================
// 响应拦截器 - 统一错误处理 + Token刷新
// ============================================
apiClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;

    // Token过期自动刷新（401且非登录接口）
    if (
      error.response?.status === 401 &&
      error.response?.data?.code === 'TOKEN_EXPIRED' &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/')
    ) {
      originalRequest._retry = true;

      try {
        const refreshToken = await AsyncStorage.getItem('refresh_token');
        if (!refreshToken) throw new Error('No refresh token');

        // 调用刷新接口获取新Token
        const response = await axios.post(
          `${ApiEndpoints.base}${ApiEndpoints.auth.refresh}`,
          { refreshToken }
        );

        const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
          response.data.data;

        // 存储新Token
        await AsyncStorage.setItem('access_token', newAccessToken);
        await AsyncStorage.setItem('refresh_token', newRefreshToken);

        // 重试原请求
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        // 刷新失败，清除Token并触发全局登出
        await AsyncStorage.multiRemove(['access_token', 'refresh_token', 'user_info']);
        authEvents.emitLogout('登录已过期，请重新登录');
        return Promise.reject(refreshError);
      }
    }

    // 其他错误：提取可读 message，包装成 Error 对象避免 LogBox 渲染原始 JSON
    const errData = error.response?.data;
    const message =
      (typeof errData === 'object' && errData !== null && 'message' in errData)
        ? String(errData.message)
        : (typeof errData === 'string' ? errData : error.message || '网络请求失败');
    return Promise.reject(new Error(message));
  },
);

// ============================================
// SSE流式请求方法（用于AI解析）
// ============================================
export async function fetchSSEStream<T>(
  url: string,
  data: object,
  onEvent: (event: T) => void,
  onDone?: () => void,
  onError?: (error: Error) => void,
): Promise<void> {
  try {
    const token = await AsyncStorage.getItem('access_token');

    const response = await fetch(`${ApiEndpoints.base}${url}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: token ? `Bearer ${token}` : '',
        Accept: 'text/event-stream',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok || !response.body) {
      throw new Error(`HTTP ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // 按SSE协议解析 \n\n 分隔的事件
      const events = buffer.split('\n\n');
      buffer = events.pop() || ''; // 最后一个可能不完整

      for (const event of events) {
        if (!event.trim()) continue;
        
        // 解析 data: {...} 行
        const dataLine = event.split('\n').find(line => line.startsWith('data:'));
        if (dataLine) {
          const jsonStr = dataLine.substring(5).trim();
          if (jsonStr === '[DONE]') {
            onDone?.();
            return;
          }
          try {
            onEvent(JSON.parse(jsonStr));
          } catch {
            // 忽略解析错误
          }
        }
      }
    }

    onDone?.();
  } catch (error: any) {
    onError?.(error);
  }
}

export default apiClient;
