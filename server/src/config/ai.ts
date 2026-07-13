import dotenv from 'dotenv';
dotenv.config();

/**
 * AI 模型配置
 *
 * 支持 DeepSeek 作为主模型。可扩展 OpenAI 作为备选。
 *
 * 对应环境变量：
 * - DEEPSEEK_API_KEY         DeepSeek API Key
 * - DEEPSEEK_API_BASE_URL    DeepSeek API 地址（默认 https://api.deepseek.com/v1）
 * - DEEPSEEK_MODEL           模型名称（默认 deepseek-chat）
 * - OPENAI_API_KEY           OpenAI API Key（可选，用于降级）
 * - OPENAI_API_BASE_URL      OpenAI API 地址
 * - OPENAI_MODEL             模型名称（默认 gpt-4o-mini）
 * - AI_TIMEOUT               AI 请求超时 ms（默认 10000）
 * - AI_MAX_TOKENS            默认最大 Token 数（默认 2500）
 * - AI_TEMPERATURE           默认温度参数（默认 0.6）
 */

export interface AIProviderConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export interface AIConfig {
  /** DeepSeek 主模型配置 */
  deepseek: AIProviderConfig;
  /** OpenAI 备选模型配置 */
  openai: AIProviderConfig;
  /** 默认请求超时（毫秒） */
  timeout: number;
  /** 默认最大 token */
  maxTokens: number;
  /** 默认温度 */
  temperature: number;
}

export const aiConfig: AIConfig = {
  deepseek: {
    apiKey: process.env.DEEPSEEK_API_KEY || '',
    baseUrl: process.env.DEEPSEEK_API_BASE_URL || 'https://api.deepseek.com/v1',
    model: process.env.DEEPSEEK_MODEL || 'deepseek-chat',
  },

  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    baseUrl: process.env.OPENAI_API_BASE_URL || 'https://api.openai.com/v1',
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  },

  timeout: parseInt(process.env.AI_TIMEOUT || '10000', 10),
  maxTokens: parseInt(process.env.AI_MAX_TOKENS || '2500', 10),
  temperature: parseFloat(process.env.AI_TEMPERATURE || '0.6'),
};

/**
 * 判断 AI 服务是否可用（至少配置了 DeepSeek 或 OpenAI）
 */
export function isAIEnabled(): boolean {
  return !!(aiConfig.deepseek.apiKey || aiConfig.openai.apiKey);
}

/**
 * 获取当前活跃的 AI Provider
 */
export function getActiveProvider(): 'deepseek' | 'openai' | null {
  if (aiConfig.deepseek.apiKey) return 'deepseek';
  if (aiConfig.openai.apiKey) return 'openai';
  return null;
}

export default aiConfig;
