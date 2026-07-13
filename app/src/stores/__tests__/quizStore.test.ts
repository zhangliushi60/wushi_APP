import { useQuizStore } from '../quizStore';
import type { Question, QuizResult } from '../../types/quiz.types';

function makeQuestion(id: string, answer: string): Question {
  return {
    id,
    subject: 'COMPREHENSIVE',
    knowledgeArea: '整合管理',
    difficulty: 3,
    type: 'SINGLE_CHOICE',
    year: 2024,
    chapterOrder: 1,
    content: { stem: `题目${id}`, options: ['A', 'B', 'C', 'D'], explanation: `解析${id}` },
    answer,
    tags: 'tag1',
  };
}

describe('useQuizStore', () => {
  beforeEach(() => {
    // 重置 store（跳过 persist 以避免 hydration 问题）
    useQuizStore.setState({
      questions: [],
      currentIndex: 0,
      answers: {},
      favorites: {},
      results: [],
      isLoading: false,
      isFinished: false,
    });
  });

  describe('基础 actions', () => {
    it('setQuestions 应设置题目列表并关闭 loading', () => {
      const qs = [makeQuestion('q1', 'A')];
      useQuizStore.getState().setQuestions(qs);
      const s = useQuizStore.getState();
      expect(s.questions).toHaveLength(1);
      expect(s.isLoading).toBe(false);
    });

    it('setLoading 应设置 loading 状态', () => {
      useQuizStore.getState().setLoading(true);
      expect(useQuizStore.getState().isLoading).toBe(true);
    });

    it('setCurrentIndex 应更新当前索引', () => {
      useQuizStore.getState().setCurrentIndex(3);
      expect(useQuizStore.getState().currentIndex).toBe(3);
    });
  });

  describe('答题流程', () => {
    it('setAnswer 应记录用户选择', () => {
      useQuizStore.getState().setAnswer('q1', 'A');
      expect(useQuizStore.getState().answers.q1).toBe('A');
    });

    it('toggleFavorite 应切换收藏状态', () => {
      const { toggleFavorite } = useQuizStore.getState();
      toggleFavorite('q1');
      expect(useQuizStore.getState().favorites.q1).toBe(true);
      toggleFavorite('q1');
      expect(useQuizStore.getState().favorites.q1).toBe(false);
    });

    it('addResult 应追加判分结果，同一 questionId 应覆盖', () => {
      const r1: QuizResult = { questionId: 'q1', isCorrect: true, userAnswer: 'A', correctAnswer: 'A' };
      const r2: QuizResult = { questionId: 'q1', isCorrect: false, userAnswer: 'B', correctAnswer: 'A' };

      useQuizStore.getState().addResult(r1);
      useQuizStore.getState().addResult(r2);

      const { results } = useQuizStore.getState();
      expect(results).toHaveLength(1);
      expect(results[0].isCorrect).toBe(false);
    });
  });

  describe('计算属性', () => {
    it('answeredCount 应正确计数', () => {
      const { setAnswer } = useQuizStore.getState();
      setAnswer('q1', 'A');
      setAnswer('q2', 'B');
      setAnswer('q3', 'C');
      expect(useQuizStore.getState().answeredCount()).toBe(3);
    });

    it('correctCount 应正确计数', () => {
      const { addResult } = useQuizStore.getState();
      addResult({ questionId: 'q1', isCorrect: true, userAnswer: 'A', correctAnswer: 'A' });
      addResult({ questionId: 'q2', isCorrect: false, userAnswer: 'C', correctAnswer: 'B' });
      addResult({ questionId: 'q3', isCorrect: true, userAnswer: 'D', correctAnswer: 'D' });
      expect(useQuizStore.getState().correctCount()).toBe(2);
    });

    it('accuracy 应计算正确百分比', () => {
      const { addResult } = useQuizStore.getState();
      addResult({ questionId: 'q1', isCorrect: true, userAnswer: 'A', correctAnswer: 'A' });
      addResult({ questionId: 'q2', isCorrect: false, userAnswer: 'C', correctAnswer: 'B' });
      // 1/2 = 50%
      expect(useQuizStore.getState().accuracy()).toBe(50);
    });

    it('空 results 时 accuracy 应返回 0', () => {
      expect(useQuizStore.getState().accuracy()).toBe(0);
    });

    it('currentProgress 应根据 index/questions 计算', () => {
      const qs = [makeQuestion('q1', 'A'), makeQuestion('q2', 'B'), makeQuestion('q3', 'C'), makeQuestion('q4', 'D')];
      useQuizStore.getState().setQuestions(qs);
      useQuizStore.getState().setCurrentIndex(1); // 第2题
      // (1+1)/4*100 = 50
      expect(useQuizStore.getState().currentProgress()).toBe(50);
    });

    it('空题目时 currentProgress 应返回 0', () => {
      useQuizStore.getState().setQuestions([]);
      expect(useQuizStore.getState().currentProgress()).toBe(0);
    });

    it('hasCurrentAnswer 应正确判断', () => {
      const qs = [makeQuestion('q1', 'A')];
      useQuizStore.getState().setQuestions(qs);
      expect(useQuizStore.getState().hasCurrentAnswer()).toBe(false);

      useQuizStore.getState().setAnswer('q1', 'B');
      expect(useQuizStore.getState().hasCurrentAnswer()).toBe(true);
    });
  });

  describe('resetQuiz', () => {
    it('应恢复所有状态到初始值', () => {
      const qs = [makeQuestion('q1', 'A')];
      const s = useQuizStore.getState();
      s.setQuestions(qs);
      s.setAnswer('q1', 'A');
      s.addResult({ questionId: 'q1', isCorrect: true, userAnswer: 'A', correctAnswer: 'A' });
      s.resetQuiz();

      const reset = useQuizStore.getState();
      expect(reset.questions).toHaveLength(0);
      expect(reset.currentIndex).toBe(0);
      expect(Object.keys(reset.answers)).toHaveLength(0);
      expect(reset.results).toHaveLength(0);
      expect(reset.isFinished).toBe(false);
    });
  });

  describe('markFinished', () => {
    it('应标记为已完成', () => {
      useQuizStore.getState().markFinished();
      expect(useQuizStore.getState().isFinished).toBe(true);
    });
  });
});
