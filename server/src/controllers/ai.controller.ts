import { Request, Response } from 'express';
import AIService from '../services/ai.service.js';

export class AIController {
  /**
   * POST /api/ai/explain - AI深度解析（SSE流式输出）
   * 
   * 请求体：
   * {
   *   questionId: string,        // 必填，题目ID
   *   userAnswer?: string,       // 选填，用户答案（用于错误归因分析）
   * }
   * 
   * 响应：SSE流 (text/event-stream)
   * 
   * 降级策略：
   * 1. Redis缓存命中 → 直接返回缓存的完整内容
   * 2. 缓存未命中 → 调用DeepSeek V3流式生成
   * 3. DeepSeek失败 → 降级GPT-4o-mini重试
   * 4. 全部失败 → 返回基础解析兜底
   */
  explain = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { questionId, userAnswer } = req.body;

    if (!questionId) {
      res.status(400).json({ code: 400, message: '缺少questionId参数' });
      return;
    }

    // 设置SSE响应头
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // 禁用nginx缓冲

    try {
      // 调用AI服务层处理（内部包含缓存查询/流式生成/降级逻辑）
      await AIService.streamExplain({
        questionId,
        userId,
        userAnswer,
      }, (chunk) => {
        // 每个token写入SSE格式
        if (chunk.isDone) {
          // 结束标记
          res.write(`event: done\ndata: ${JSON.stringify({ model: chunk.model })}\n\n`);
          res.end();
        } else {
          // 内容片段
          res.write(`data: ${JSON.stringify({ content: chunk.content, model: chunk.model })}\n\n`);
        }
      });
    } catch (error: any) {
      console.error('AI解析失败:', error);
      // SSE错误事件
      res.write(`event: error\ndata: ${JSON.stringify({ error: error.message || 'AI服务暂时不可用' })}\n\n`);
      res.end();
    }
  };
}
