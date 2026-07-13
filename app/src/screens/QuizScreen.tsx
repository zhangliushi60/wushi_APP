/**
 * 综合知识刷题页 ★ 核心页面
 * 
 * 交互设计：
 * Block 1: 导航条 — 返回 + 章节名 + "第X/Y题" + 收藏星标 + 答题卡网格图标
 * Block 2: 题干区 — 知识点Tag + 难度星级 + 单选Badge + 富文本题干
 * Block 3: ABCD选项区 — 四个选项卡片，点击高亮，提交后对错着色
 * Block 4: 对错反馈条（提交后滑出）
 * Block 5: 底部操作栏 — 提交前→"提交答案"；提交后→"上一题"+"下一题+查看解析"
 * Block 6: 答题卡半屏抽屉 — 网格矩阵，颜色编码(未答/已答/当前/收藏/错误/正确)
 */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView,
  PanResponder, Dimensions, FlatList,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { RootStackParamList } from '../navigation/navigationTypes';

import { theme } from '../constants/theme';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Tag } from '../components/Tag';
import { OptionItem } from '../components/OptionItem';
import { Button } from '../components/Button';
import { ProgressBar } from '../components/ProgressBar';
import { LoadingState } from '../components/LoadingState';

import quizService from '../services/quizService';
import { useQuizStore } from '../stores/quizStore';
import type { Question, QuizResult } from '../types/quiz.types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type QuizRouteParams = RootStackParamList['Quiz'];

export const QuizScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'Quiz'>>();
  const chapterId = (route.params as QuizRouteParams)?.chapterId ?? '';
  const chapterName = (route.params as QuizRouteParams)?.chapterName ?? '刷题';

  const {
    questions, currentIndex, answers, favorites, results, isLoading,
    setQuestions, setCurrentIndex, setAnswer, addResult, toggleFavorite, resetQuiz, setLoading,
  } = useQuizStore();

  // UI状态
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [currentResult, setCurrentResult] = useState<QuizResult | null>(null);
  const [basicExplanation, setBasicExplanation] = useState<{ hints: string[]; knowledgePoints: string[] } | null>(null);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [showAnswerSheet, setShowAnswerSheet] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const mountedRef = useRef(true);
  const abortRef = useRef<AbortController | null>(null);

  const currentQuestion: Question | undefined = questions[currentIndex];

  // 安全复位：如果持久化的 currentIndex 越界则重置到 0
  useEffect(() => {
    if (questions.length > 0 && currentIndex >= questions.length) {
      setCurrentIndex(0);
    }
  }, [questions.length, currentIndex]);

  // 加载题目（store 已配置 skipHydration，每次进入都是干净初始态）
  useEffect(() => {
    mountedRef.current = true;
    loadQuestions();
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
      cleanupTimer();
      resetQuiz();
    };
  }, [chapterId]);

  // 计时器
  useEffect(() => {
    if (!submitted && currentQuestion) {
      setTimerSeconds(0);
      timerRef.current = setInterval(() => setTimerSeconds(p => p + 1), 1000);
    }
    return cleanupTimer;
  }, [currentIndex, submitted]);

  const loadQuestions = async () => {
    setLoadError(null);
    setLoading(true);

    // 取消上一次未完成的请求
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    try {
      // 35秒硬超时兜底（axios timeout=30s 在部分 RN 环境不生效）
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('请求超时，请检查网络后重试')), 35000),
      );
      const fetchPromise = quizService.getQuestions({ chapterId, limit: 200 }, abortRef.current.signal);
      const res = await Promise.race([fetchPromise, timeoutPromise]);

      if (!mountedRef.current) return;
      setQuestions(res.data.list as Question[]);
      if (mountedRef.current) setLoading(false);
    } catch (e: any) {
      if (!mountedRef.current) return;
      // 请求被取消（AbortController.abort()）不显示错误
      if (e?.name === 'AbortError' || e?.code === 'ERR_CANCELED') return;
      const rawMsg = e?.message || String(e) || '网络请求失败';
      console.error('[Quiz] 加载题目失败:', rawMsg);
      setLoadError(rawMsg);
      if (mountedRef.current) setLoading(false);
    }
  };

  const cleanupTimer = () => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  };

  // 选择选项
  const handleSelectOption = (option: string) => {
    if (!submitted) setSelectedAnswer(option);
  };

  // 提交答案
  const handleSubmit = async () => {
    if (!selectedAnswer || !currentQuestion || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await quizService.submitAnswer(currentQuestion.id, selectedAnswer as 'A', timerSeconds);
      setSubmitted(true);
      setCurrentResult({ ...res.data.result, questionId: currentQuestion.id } as QuizResult);
      // 保存服务端返回的基础解析数据
      setBasicExplanation({
        hints: res.data.explanation?.points || [],
        knowledgePoints: res.data.explanation?.keyPoints || [],
      });
      setAnswer(currentQuestion.id, selectedAnswer);
      addResult({
        questionId: currentQuestion.id,
        isCorrect: res.data.result.isCorrect,
        userAnswer: selectedAnswer,
        correctAnswer: res.data.result.correctAnswer,
      });
      cleanupTimer();
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || '提交失败，请重试';
      setSubmitError(msg);
      console.error('[Quiz] 提交失败:', msg);
    }
    finally { setSubmitting(false); }
  };

  // 切题导航
  const goToNext = () => {
    if (currentIndex >= questions.length - 1 && currentResult) {
      (navigation as any).navigate('Explanation', {
        questionId: currentQuestion!.id,
        result: {
          ...currentResult,
          questionKnowledgeArea: currentQuestion?.knowledgeArea,
        },
        question: currentQuestion ? {
          stem: currentQuestion.content.stem,
          options: currentQuestion.content.options,
          difficulty: currentQuestion.difficulty,
          year: currentQuestion.year,
          tags: currentQuestion.tags,
        } : undefined,
        basicExplanation: basicExplanation || undefined,
      });
      return;
    }
    const nextIdx = Math.min(currentIndex + 1, questions.length - 1);
    switchToQuestion(nextIdx);
  };

  const goToPrev = () => {
    if (currentIndex <= 0) return;
    switchToQuestion(currentIndex - 1);
  };

  const switchToQuestion = (idx: number) => {
    const q = questions[idx];
    setCurrentIndex(idx);
    setSelectedAnswer(answers[q?.id] || null);
    setSubmitted(!!answers[q?.id]);
    setCurrentResult(results.find(r => r.questionId === q?.id) || null);
    setBasicExplanation(null);
    setSubmitError(null);
    setShowAnswerSheet(false);
  };

  // 横滑手势切题
  const panResponder = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, gs) => Math.abs(gs.dx) > 50 && Math.abs(gs.dy) < 30,
    onPanResponderEnd: (_, gs) => {
      if (!submitted) return;
      if (gs.dx > 80) goToPrev();
      else if (gs.dx < -80) goToNext();
    },
  })).current;

  const handleToggleFavorite = () => currentQuestion && toggleFavorite(currentQuestion.id);

  // 格式化时间
  const fmtTime = (s: number): string =>
    `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  // 获取选项状态
  const getOptStatus = (opt: string): 'default' | 'selected' | 'correct' | 'wrong' => {
    if (!submitted) return opt === selectedAnswer ? 'selected' : 'default';
    if (opt === currentResult?.correctAnswer) return 'correct';
    if (opt === selectedAnswer && opt !== currentResult?.correctAnswer) return 'wrong';
    return 'default';
  };

  // 解析题目内容
  const parseContent = (): { stem: string; options: string[] } => {
    if (!currentQuestion?.content) return { stem: '题目内容加载失败', options: ['', '', '', ''] };
    try {
      const c = typeof currentQuestion.content === 'string'
        ? JSON.parse(currentQuestion.content) : currentQuestion.content;
      if (!c || typeof c !== 'object') return { stem: String(c), options: ['', '', '', ''] };
      return { stem: c.stem || '', options: Array.isArray(c.options) && c.options.length >= 4 ? c.options : ['A', 'B', 'C', 'D'] };
    } catch { return { stem: String(currentQuestion.content), options: ['', '', '', ''] }; }
  };

  // 加载失败：显示错误+重试按钮
  if (loadError) {
    return (
      <SafeAreaView style={s.container}>
        <View style={s.errorWrap}>
          <Text style={s.errorIcon}>😵</Text>
          <Text style={s.errorTitle}>加载失败</Text>
          <Text style={s.errorMsg}>{loadError}</Text>
          <Button title="重新加载" variant="primary" onPress={loadQuestions} />
        </View>
      </SafeAreaView>
    );
  }

  // 加载中：显示旋转菊花
  if (isLoading) {
    return (
      <SafeAreaView style={s.container}>
        <LoadingState type="spinner" message={`正在加载${chapterName}的题目…`} fullScreen />
      </SafeAreaView>
    );
  }

  // 无数据：显示空状态
  if (questions.length === 0) {
    return (
      <SafeAreaView style={s.container}>
        <LoadingState type="empty" message="该章节暂无题目，请稍后再试" />
      </SafeAreaView>
    );
  }

  // 安全兜底：questions 已加载但 currentIndex 越界
  if (!currentQuestion) {
    return (
      <SafeAreaView style={s.container}>
        <LoadingState type="spinner" message="正在准备题目…" fullScreen />
      </SafeAreaView>
    );
  }

  const { stem, options } = parseContent();

  return (
    <SafeAreaView style={s.container} {...panResponder.panHandlers}>
      {/* ====== Block 1: 导航条 ====== */}
      <View style={s.navbar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.navBtn}>
          <Text style={s.backArrow}>‹</Text>
        </TouchableOpacity>
        <View style={s.navCenter}>
          <Text style={s.navChapter} numberOfLines={1}>{chapterName}</Text>
          <Text style={s.navProgress}>第{currentIndex + 1}/{questions.length}题</Text>
        </View>
        <View style={s.navRight}>
          <TouchableOpacity onPress={handleToggleFavorite} style={s.iconBtn}>
            <Text style={[s.starIcon, favorites[currentQuestion?.id] && s.starActive]}>★</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowAnswerSheet(true)} style={s.iconBtn}>
            <Text style={s.gridIcon}>⊞</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 进度条 */}
      <ProgressBar progress={((currentIndex + 1) / questions.length) * 100}
                   color={theme.colors.primary} height={3} />

      {/* ====== Block 2+3: 题干 + 选项区 ====== */}
      <View style={s.scrollArea}>
        <Card variant="shadow" style={s.qCard}>
          {/* 标签行 */}
          <View style={s.tagRow}>
            <Tag label={currentQuestion!.knowledgeArea} variant="hit" size="sm" />
            <Tag label={'★'.repeat(currentQuestion!.difficulty) + '☆'.repeat(5 - currentQuestion!.difficulty)}
                 size="sm" />
            <Badge text="单选题" variant="primary" size="sm" />
          </View>

          {/* 题干 */}
          <Text style={s.stem} selectable>{stem}</Text>
          <View style={s.divider} />

          {/* ABCD选项 */}
          <View style={s.optsArea}>
            {(['A','B','C','D'] as const).map((letter, i) => (
              <OptionItem key={letter} letter={letter} content={options[i] || ''}
                          state={getOptStatus(letter)}
                          disabled={submitted}
                          onPress={() => handleSelectOption(letter)}
                          style={s.optItem} />
            ))}
          </View>
        </Card>
      </View>

      {/* ====== Block 4: 对错反馈条 ====== */}
      {submitted && currentResult && (
        <View style={[s.feedbackBar,
               { backgroundColor: currentResult.isCorrect ? '#E8F8EE' : '#FDEEEE' }]}>
          <Text style={[s.feedbackTxt,
                { color: currentResult.isCorrect ? theme.colors.success : theme.colors.danger }]}>
            {currentResult.isCorrect ? '✓ 回答正确!' : '✗ 回答错误'}
          </Text>
          {!currentResult.isCorrect &&
            <Text style={s.feedbackHint}>正确答案是 {currentResult.correctAnswer}</Text>}
        </View>
      )}

      {/* ====== Block 5: 底部操作栏 ====== */}
      <View style={s.bottomBar}>
        {/* 提交错误提示 */}
        {submitError && (
          <View style={s.submitErrorWrap}>
            <Text style={s.submitErrorTxt}>⚠ {submitError}</Text>
            <TouchableOpacity onPress={() => setSubmitError(null)}>
              <Text style={s.submitErrorClose}>✕</Text>
            </TouchableOpacity>
          </View>
        )}
        {!submitted ? (
          <Button title="提交答案" variant="primary"
                  disabled={!selectedAnswer || submitting}
                  loading={submitting} onPress={handleSubmit} style={s.submitBtn} />
        ) : (
          <View style={s.btnRow}>
            <Button title="上一题" variant="outline" disabled={currentIndex <= 0}
                    onPress={goToPrev} style={s.prevBtn} />
            <Button title={currentIndex >= questions.length - 1 ? '查看解析' : '下一题'}
                    variant="primary" onPress={goToNext} style={s.nextBtn} />
          </View>
        )}
        <Text style={s.timer}>⏱ {fmtTime(timerSeconds)}</Text>
      </View>

      {/* ====== Block 6: 答题卡半屏抽屉 ====== */}
      {showAnswerSheet && (
        <>
          <TouchableOpacity activeOpacity={1} onPress={() => setShowAnswerSheet(false)}
                            style={s.sheetMask} />
          <View style={s.sheet}>
            <View style={s.sheetHeader}>
              <Text style={s.sheetTitle}>答题卡</Text>
              <TouchableOpacity onPress={() => setShowAnswerSheet(false)}>
                <Text style={s.sheetClose}>✕</Text>
              </TouchableOpacity>
            </View>
            
            {/* 6列网格 */}
            <FlatList
              data={questions}
              numColumns={6}
              keyExtractor={(item) => item.id}
              columnWrapperStyle={s.gridRow}
              renderItem={({ item: q, index }) => {
                const ans = answers[q.id];
                const res = results.find(r => r.questionId === q.id);
                const isCurr = index === currentIndex;
                let bgStyle: any = s.cellDefault;
                if (res) bgStyle = res.isCorrect ? s.cellCorrect : s.cellWrong;
                else if (ans) bgStyle = s.cellAnswered;

                return (
                  <TouchableOpacity style={[s.cell, isCurr && s.cellCurrent, bgStyle]}
                                    onPress={() => { switchToQuestion(index); }}>
                    <Text style={s.cellTxt}>{index + 1}</Text>
                    {favorites[q.id] && <Text style={s.cellStar}>★</Text>}
                    {res?.isCorrect && <Text style={s.cellCheck}>✓</Text>}
                    {res && !res.isCorrect && <Text style={s.cellX}>✗</Text>}
                  </TouchableOpacity>
                );
              }}
              contentContainerStyle={s.gridContent}
            />

            {/* 图例 */}
            <View style={s.legend}>
              {([
                ['未答' as string, s.cellDefault],
                ['已答' as string, s.cellAnswered],
                ['正确' as string, s.cellCorrect],
                ['错误' as string, s.cellWrong],
              ] as Array<[string, any]>).map(([label, st]) => (
                <View key={String(label)} style={s.legItem}>
                  <View style={[s.legDot, st]} /><Text style={s.legTxt}>{label}</Text>
                </View>
              ))}
            </View>
          </View>
        </>
      )}
    </SafeAreaView>
  );
};

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  
  navbar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 12, paddingVertical: 12, backgroundColor: '#FFFFFF',
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme.colors.border,
  },
  navBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  backArrow: { fontSize: 28, color: theme.colors.textPrimary },
  navCenter: { flex: 1, alignItems: 'center' },
  navChapter: { fontSize: 15, fontWeight: '600', color: theme.colors.textPrimary },
  navProgress: { fontSize: 13, color: theme.colors.textSecondary, marginTop: 2 },
  navRight: { flexDirection: 'row', alignItems: 'center' },
  iconBtn: { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  starIcon: { fontSize: 22, color: theme.colors.textTertiary },
  starActive: { color: '#FA9D3B' },
  gridIcon: { fontSize: 20, color: theme.colors.textTertiary },

  scrollArea: { flex: 1, paddingHorizontal: 16, paddingTop: 14 },
  qCard: { padding: 16, borderRadius: 16 },
  tagRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  stem: {
    fontSize: 16, lineHeight: 26, color: theme.colors.textPrimary,
    fontWeight: '500',
  },
  divider: { height: 1, backgroundColor: theme.colors.divider, marginVertical: 16 },
  optsArea: { gap: 10 },

  feedbackBar: {
    marginHorizontal: 16, paddingVertical: 12, paddingHorizontal: 16,
    borderRadius: 10, flexDirection: 'row', alignItems: 'center',
  },
  feedbackTxt: { fontSize: 16, fontWeight: '600' },
  feedbackHint: { fontSize: 14, color: theme.colors.textSecondary, marginLeft: 12 },

  bottomBar: {
    paddingHorizontal: 16, paddingBottom: 20, paddingTop: 10,
    backgroundColor: '#FFFFFF',
    borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.border,
  },
  submitBtn: {},
  btnRow: { flexDirection: 'row', gap: 12 },
  prevBtn: { flex: 0.35 },
  nextBtn: { flex: 0.65 },
  timer: { textAlign: 'center', marginTop: 8, fontSize: 13, color: theme.colors.textTertiary },

  optItem: {},

  // --- 答题卡抽屉 ---
  sheetMask: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheet: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    height: '55%', backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
    paddingTop: 4, paddingHorizontal: 16,
  },
  sheetHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 16,
  },
  sheetTitle: { fontSize: 17, fontWeight: '600', color: theme.colors.textPrimary },
  sheetClose: { fontSize: 18, color: theme.colors.textTertiary, padding: 4 },

  gridContent: { paddingBottom: 16 },
  gridRow: { justifyContent: 'space-between', marginBottom: 6 },

  cell: {
    width: (SCREEN_WIDTH - 48) / 6 - 4, aspectRatio: 1,
    borderRadius: 6, justifyContent: 'center', alignItems: 'center',
    position: 'relative',
  },
  cellDefault: { backgroundColor: theme.colors.fillLight },
  cellAnswered: { borderColor: theme.colors.primary, borderWidth: 1.5, backgroundColor: '#FFFFFF' },
  cellCorrect: { backgroundColor: theme.colors.successLight },
  cellWrong: { backgroundColor: theme.colors.dangerLight },
  cellCurrent: { borderColor: theme.colors.primary, borderWidth: 2, transform: [{ scale: 1.05 }] },
  cellTxt: { fontSize: 13, fontWeight: '500', color: theme.colors.textPrimary },
  cellStar: { position: 'absolute', top: 2, right: 3, fontSize: 9, color: '#FA9D3B' },
  cellCheck: { position: 'absolute', bottom: 2, right: 4, fontSize: 11, color: theme.colors.success, fontWeight: '700' },
  cellX: { position: 'absolute', bottom: 2, right: 4, fontSize: 11, color: theme.colors.danger, fontWeight: '700' },

  legend: { flexDirection: 'row', justifyContent: 'center', gap: 20, paddingBottom: 8 },
  legItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legDot: { width: 14, height: 14, borderRadius: 4 },
  legTxt: { fontSize: 12, color: theme.colors.textTertiary },

  // --- 错误态 ---
  errorWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  errorIcon: { fontSize: 48, marginBottom: 16 },
  errorTitle: { fontSize: 18, fontWeight: '700', color: theme.colors.textPrimary, marginBottom: 8 },
  errorMsg: { fontSize: 14, color: theme.colors.textTertiary, textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  submitErrorWrap: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#FFF0F0', paddingVertical: 8, paddingHorizontal: 12,
    borderRadius: 8, marginBottom: 8,
  },
  submitErrorTxt: { fontSize: 13, color: theme.colors.danger, flex: 1 },
  submitErrorClose: { fontSize: 14, color: theme.colors.textTertiary, padding: 4, marginLeft: 8 },
});

export default QuizScreen;
