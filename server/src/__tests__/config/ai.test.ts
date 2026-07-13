import { describe, it, expect, beforeEach, vi } from 'vitest';

beforeEach(() => {
  vi.resetModules();
  delete process.env.DEEPSEEK_API_KEY;
  delete process.env.OPENAI_API_KEY;
  delete process.env.AI_TIMEOUT;
  delete process.env.AI_MAX_TOKENS;
  delete process.env.AI_TEMPERATURE;
});

async function loadAIModule() {
  return await import('../../config/ai.js');
}

describe('aiConfig', () => {
  it('DeepSeek 应使用默认模型和地址', async () => {
    const { aiConfig } = await loadAIModule();
    expect(aiConfig.deepseek.apiKey).toBe('');
    expect(aiConfig.deepseek.baseUrl).toBe('https://api.deepseek.com/v1');
    expect(aiConfig.deepseek.model).toBe('deepseek-chat');
  });

  it('OpenAI 应使用默认模型和地址', async () => {
    const { aiConfig } = await loadAIModule();
    expect(aiConfig.openai.apiKey).toBe('');
    expect(aiConfig.openai.baseUrl).toBe('https://api.openai.com/v1');
    expect(aiConfig.openai.model).toBe('gpt-4o-mini');
  });

  it('应正确解析超时/maxTokens/temperature', async () => {
    process.env.AI_TIMEOUT = '30000';
    process.env.AI_MAX_TOKENS = '4000';
    process.env.AI_TEMPERATURE = '0.3';
    const { aiConfig } = await loadAIModule();
    expect(aiConfig.timeout).toBe(30000);
    expect(aiConfig.maxTokens).toBe(4000);
    expect(aiConfig.temperature).toBe(0.3);
  });
});

describe('isAIEnabled', () => {
  it('两个都未配置时返回 false', async () => {
    const { isAIEnabled } = await loadAIModule();
    expect(isAIEnabled()).toBe(false);
  });

  it('仅 DeepSeek 配置时返回 true', async () => {
    process.env.DEEPSEEK_API_KEY = 'sk-test';
    const { isAIEnabled } = await loadAIModule();
    expect(isAIEnabled()).toBe(true);
  });

  it('仅 OpenAI 配置时返回 true', async () => {
    process.env.OPENAI_API_KEY = 'sk-openai-test';
    const { isAIEnabled } = await loadAIModule();
    expect(isAIEnabled()).toBe(true);
  });
});

describe('getActiveProvider', () => {
  it('两者都未配置时返回 null', async () => {
    const { getActiveProvider } = await loadAIModule();
    expect(getActiveProvider()).toBeNull();
  });

  it('DeepSeek 优先', async () => {
    process.env.DEEPSEEK_API_KEY = 'sk-deepseek';
    process.env.OPENAI_API_KEY = 'sk-openai';
    const { getActiveProvider } = await loadAIModule();
    expect(getActiveProvider()).toBe('deepseek');
  });

  it('DeepSeek 不可用时返回 openai', async () => {
    process.env.OPENAI_API_KEY = 'sk-openai';
    const { getActiveProvider } = await loadAIModule();
    expect(getActiveProvider()).toBe('openai');
  });
});
