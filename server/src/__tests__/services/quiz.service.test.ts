import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock Prisma
const mockPrisma = {
  question: {
    findUnique: vi.fn(),
    findMany: vi.fn(),
    count: vi.fn(),
  },
  userAnswer: {
    create: vi.fn(),
    findFirst: vi.fn(),
    groupBy: vi.fn(),
    count: vi.fn(),
  },
  errorBook: {
    findUnique: vi.fn(),
    upsert: vi.fn(),
    update: vi.fn(),
  },
  aiExplanation: {
    findUnique: vi.fn(),
  },
};

vi.mock('@prisma/client', () => ({
  PrismaClient: vi.fn(() => mockPrisma),
}));

vi.mock('../../lib/logger.js', () => ({
  default: { info: vi.fn(), error: vi.fn() },
  logger: { info: vi.fn(), error: vi.fn() },
}));

let quizService: any;
const { quizService: svc } = await import('../../services/quiz.service.js');
quizService = svc;

describe('QuizService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getQuestionDetail', () => {
    it('题目不存在时返回 null', async () => {
      mockPrisma.question.findUnique.mockResolvedValue(null);
      const result = await quizService.getQuestionDetail('u1', 'q_nonexistent');
      expect(result).toBeNull();
    });

    it('题目存在时返回含 userHistory 的详情', async () => {
      const mockQ = {
        id: 'q1',
        subject: 'COMPREHENSIVE',
        knowledgeArea: '整合管理',
        difficulty: 3,
        type: 'SINGLE_CHOICE',
        year: 2024,
        chapterOrder: 1,
        content: { stem: '题目内容', options: ['A', 'B', 'C', 'D'] },
        answer: 'A',
        tags: 'tag1,tag2',
      };
      mockPrisma.question.findUnique.mockResolvedValue(mockQ);
      mockPrisma.userAnswer.findFirst.mockResolvedValue(null);

      const result = await quizService.getQuestionDetail('u1', 'q1');
      expect(result).not.toBeNull();
      expect(result.id).toBe('q1');
      expect(result.userHistory).toBeNull();
    });
  });

  describe('submitAnswer', () => {
    it('题目不存在时应抛出异常', async () => {
      mockPrisma.question.findUnique.mockResolvedValue(null);
      await expect(
        quizService.submitAnswer('u1', 'q_bad', 'A', 10, 'practice')
      ).rejects.toThrow('题目不存在');
    });

    it('答对时不应写入错题本', async () => {
      mockPrisma.question.findUnique.mockResolvedValue({
        id: 'q1',
        answer: 'A',
        knowledgeArea: '风险管理',
        content: JSON.stringify({ points: ['解析点1'], keyPoints: ['关键1'], knowledgeTags: ['tag1'] }),
      });
      mockPrisma.userAnswer.create.mockResolvedValue({});
      mockPrisma.aiExplanation.findUnique.mockResolvedValue({ id: 'expl_1' });

      const result = await quizService.submitAnswer('u1', 'q1', 'A', 15, 'practice');
      expect(result.result.isCorrect).toBe(true);
      expect(result.result.correctAnswer).toBe('A');
      expect(result.hasAIExplanation).toBe(true);
      expect(mockPrisma.errorBook.upsert).not.toHaveBeenCalled();
    });

    it('答错时应写入错题本', async () => {
      mockPrisma.question.findUnique.mockResolvedValue({
        id: 'q2',
        answer: 'B',
        knowledgeArea: '进度管理',
        content: JSON.stringify({ points: [], keyPoints: [], knowledgeTags: [] }),
      });
      mockPrisma.userAnswer.create.mockResolvedValue({});
      mockPrisma.errorBook.upsert.mockResolvedValue({});
      mockPrisma.aiExplanation.findUnique.mockResolvedValue(null);

      const result = await quizService.submitAnswer('u1', 'q2', 'A', 20, 'practice');
      expect(result.result.isCorrect).toBe(false);
      expect(result.result.correctAnswer).toBe('B');
      expect(mockPrisma.errorBook.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId_questionId: { userId: 'u1', questionId: 'q2' } },
          create: expect.objectContaining({ status: 'ACTIVE' }),
        })
      );
    });

    it('错题复习 source 应为 ERROR_REVIEW', async () => {
      mockPrisma.question.findUnique.mockResolvedValue({
        id: 'q3',
        answer: 'C',
        knowledgeArea: '质量管理',
        content: '{}',
      });
      mockPrisma.userAnswer.create.mockResolvedValue({});
      mockPrisma.aiExplanation.findUnique.mockResolvedValue(null);

      await quizService.submitAnswer('u1', 'q3', 'C', 5, 'error_review');
      expect(mockPrisma.userAnswer.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ source: 'ERROR_REVIEW' }) })
      );
    });
  });

  describe('submitBatchAnswers', () => {
    it('批量提交应返回汇总统计', async () => {
      mockPrisma.question.findUnique
        .mockResolvedValueOnce({ id: 'q1', answer: 'A', knowledgeArea: '整合管理' })
        .mockResolvedValueOnce({ id: 'q2', answer: 'B', knowledgeArea: '范围管理' });
      mockPrisma.userAnswer.create.mockResolvedValue({});

      const result = await quizService.submitBatchAnswers('u1', [
        { questionId: 'q1', answer: 'A', durationSec: 10 },
        { questionId: 'q2', answer: 'C', durationSec: 15 },
      ]);

      expect(result.summary.totalCount).toBe(2);
      expect(result.summary.successCount).toBe(2);
      expect(result.summary.correctCount).toBe(1);
      expect(result.summary.wrongCount).toBe(1);
      expect(result.summary.accuracy).toBe(50);
    });
  });
});
