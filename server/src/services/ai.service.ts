/**
 * AI解析编排服务层
 *
 * 核心业务流程：
 * 1. 接收请求 → 校验题目存在性
 * 2. 查询Redis缓存 → 命中则直接返回缓存内容（模拟流式逐字输出）
 * 3. 缓存未命中 → 构建Prompt → 调用AIClient.streamComplete()
 * 4. 流式返回同时 → 写入Redis缓存（TTL=7天）
 * 5. DeepSeek失败 → 自动降级GPT-4o-mini → 再失败返回基础解析兜底
 */

import AIClient from '../ai/client.js';
import AICache from '../ai/cache.js';
import { buildSystemPrompt, buildUserMessage } from '../ai/prompts/explain.prompt.js';
import { PrismaClient } from '@prisma/client';
import logger from '../lib/logger.js';

const prisma = new PrismaClient();

export interface ExplainRequest {
  questionId: string;
  userId: string;
  userAnswer?: string;
}

type StreamCallback = (chunk: { content: string; isDone: boolean; model: string }) => void;

class AIService {

  async streamExplain(request: ExplainRequest, onChunk: StreamCallback): Promise<void> {
    const { questionId, userId, userAnswer } = request;

    // 1. 查询题目信息
    const question = await prisma.question.findUnique({
      where: { id: questionId },
    });

    if (!question) throw new Error('题目不存在');

    // 2. 尝试从缓存获取
    const cached = await this.getFromCache(questionId);
    if (cached) {
      logger.info('AI解析命中缓存', { questionId, userId });
      await this.simulateStreamTyping(cached, onChunk);
      return;
    }

    // 3. 构建Prompt
    let qContent = '';
    try {
      const c = typeof question.content === 'string' ? JSON.parse(question.content) : question.content;
      qContent = c.stem || String(question.content);
    } catch { qContent = String(question.content); }

    const systemPrompt = buildSystemPrompt();
    const userMessage = buildUserMessage({
      questionContent: qContent,
      correctAnswer: question.answer,
      userAnswer,
      knowledgeArea: question.knowledgeArea,
      difficulty: question.difficulty,
      year: question.year || undefined,
    });

    // 4. 调用AI模型流式生成
    let fullContent = '';

    try {
      await AIClient.streamComplete(
        {
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userMessage },
          ],
          temperature: 0.6,
          maxTokens: 2500,
          stream: true,
          timeoutMs: 60000,
        },
        (chunk) => {
          if (!chunk.isDone) {
            fullContent += chunk.content;
            onChunk(chunk);
          } else {
            this.saveToCache(questionId, fullContent, chunk.model).catch((e) =>
              logger.error('保存AI解析缓存失败', e)
            );
            onChunk(chunk);
          }
        }
      );
    } catch (error: any) {
      logger.error('AI流式生成失败，返回基础解析兜底', { questionId, error: error.message });
      const fallbackContent = this.buildFallbackExplanation(question, userAnswer);
      await this.simulateStreamTyping(fallbackContent, onChunk);
    }
  }

  private async getFromCache(questionId: string): Promise<string | null> {
    try {
      const cached = await AICache.get<{ explanation: string }>(questionId);
      if (cached?.data?.explanation) {
        logger.info('[AI] 缓存命中', { questionId, hitCount: cached.hitCount });
        return cached.data.explanation;
      }
      return null;
    } catch (e) {
      logger.warn('[AI] 缓存读取失败，跳过缓存', e);
      return null;
    }
  }

  private async saveToCache(questionId: string, content: string, model: string): Promise<void> {
    try {
      await AICache.set(questionId, { explanation: content }, model);
      logger.info('[AI] 解析已缓存', { questionId, model, contentLength: content.length });
    } catch (e) {
      logger.warn('[AI] 缓存写入失败(不影响主流程)', e);
    }
  }

  private async simulateStreamTyping(content: string, callback: StreamCallback): Promise<void> {
    const charsPerChunk = 4;

    for (let i = 0; i < content.length; i += charsPerChunk) {
      const chunk = content.slice(i, i + charsPerChunk);
      callback({ content: chunk, isDone: false, model: 'cache' });
      await this.delay(20);
    }

    callback({ content: '', isDone: true, model: 'cache' });
  }

  private buildFallbackExplanation(question: any, userAnswer?: string): string {
    const lines = [
      '【步骤拆解】',
      '第一步：本题考查的是 ' + question.knowledgeArea + ' 相关知识点',
      '第二步：正确答案是 ' + question.answer + '，因为...',
      '第三步：结合选项逐一排除即可得到正确结论。',
      '',
      ...(userAnswer && userAnswer !== question.answer
        ? ['【错误归因】',
           '您选择了 ' + userAnswer + '，可能的原因包括：概念理解不够清晰或对该知识点的应用场景不够熟悉。']
        : []
      ),
      '',
      '【关联考点】',
      '- 信息系统项目管理基础知识',
      '- 相关法律法规与标准规范',
      '- 项目管理十大知识领域综合运用',
      '',
      '【拓展延伸】',
      '建议多做类似真题，建立知识点的横向联系，提升综合分析能力。',
    ];

    return lines.join('\n');
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export default new AIService();
