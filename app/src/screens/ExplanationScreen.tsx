/**
 * 基础解析页
 * 
 * 展示答题后的答案解析：
 * - Tab切换："基础解析"(始终可看) / "AI深度解析"(会员专享)
 * - 基础解析：正确答案 + 要点提示 + 知识点Tags + AI升级引导横幅
 * - AI解析：会员可见打字机效果；免费用户毛玻璃遮罩预览2行 + 升级按钮
 */
import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/navigationTypes';

import { theme } from '../constants/theme';
import { Card } from '../components/Card';
import { Tag } from '../components/Tag';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { useAuthStore } from '../stores/authStore';
import { getSSEExplanation } from '../services/aiService';

type RouteParams = RootStackParamList['Explanation'];

export const ExplanationScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<RootStackParamList, 'Explanation'>>();
  const params = route.params as RouteParams;
  const { questionId, result, question, basicExplanation } = params;
  const { isCorrect, correctAnswer, userAnswer, questionKnowledgeArea } = result;

  const user = useAuthStore((s) => s.user);
  const isMember = user?.isMember ?? false;

  const [activeTab, setActiveTab] = useState<'basic' | 'ai'>('basic');
  const [aiContent, setAiContent] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // 组件卸载时中止正在进行的 AI 请求
  useEffect(() => {
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }
    };
  }, []);

  // 基础解析数据 — 优先用服务端返回的真实数据
  const points = basicExplanation?.hints?.length
    ? basicExplanation.hints
    : [`正确答案是 ${correctAnswer}`];
  const knowledgeTags = [
    ...(questionKnowledgeArea ? [questionKnowledgeArea] : []),
    ...(basicExplanation?.knowledgePoints?.length ? basicExplanation.knowledgePoints : []),
    question?.year ? `${question.year}年真题` : null,
    question?.tags ? question.tags : null,
  ].filter(Boolean) as string[];

  // 选项标签映射
  const optionLabels = ['A', 'B', 'C', 'D'];

  // 切换到 AI Tab / 触发 AI 请求
  const handleSwitchToAI = () => {
    setActiveTab('ai');
    if (!aiContent && isMember && !aiLoading && !aiError) {
      setAiLoading(true);

      // 创建 AbortController 用于组件卸载时取消
      const ctrl = new AbortController();
      abortRef.current = ctrl;

      getSSEExplanation({
        questionId,
        userAnswer,
        onChunk: (text) => setAiContent(prev => prev + text),
        onDone: () => { setAiLoading(false); abortRef.current = null; },
        onError: (errMsg) => {
          setAiError(errMsg || 'AI解析暂不可用，请稍后重试');
          setAiLoading(false);
          abortRef.current = null;
        },
        signal: ctrl.signal,
      });
    }
  };

  return (
    <SafeAreaView style={s.container}>
      {/* 导航栏 */}
      <View style={s.navbar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.navBtn}>
          <Text style={s.back}>‹</Text>
        </TouchableOpacity>
        <Text style={s.navTitle}>答案解析</Text>
        <View style={{ width: 44 }} />
      </View>

      {/* 结果卡片 */}
      <Card variant="shadow" style={s.resultCard}>
        <View style={[
          s.resultBadge,
          { backgroundColor: isCorrect ? '#E8F8EE' : '#FDEEEE' },
        ]}>
          <Text style={[
            s.resultTxt,
            { color: isCorrect ? theme.colors.success : theme.colors.danger },
          ]}>
            {isCorrect ? '✓ 回答正确' : '✗ 回答错误'}
          </Text>
        </View>
        <View style={s.answerRow}>
          <Text style={s.answerLabel}>您的答案：</Text>
          <Text style={[s.answerVal, userAnswer === correctAnswer ? s.green : s.red]}>
            {userAnswer}
          </Text>
        </View>
        <View style={s.answerRow}>
          <Text style={s.answerLabel}>正确答案：</Text>
          <Text style={[s.answerVal, s.green]}>{correctAnswer}</Text>
        </View>
      </Card>

      {/* ====== 题目原文 ====== */}
      {question && (
        <Card variant="shadow" style={s.questionCard}>
          <View style={s.questionHeader}>
            <Text style={s.questionMeta}>
              {questionKnowledgeArea || '综合知识'}
              {question.year ? ` · ${question.year}年真题` : ''}
              {question.difficulty ? ` · 难度 ${'★'.repeat(question.difficulty)}${'☆'.repeat(5 - question.difficulty)}` : ''}
            </Text>
          </View>
          <Text style={s.questionStem}>{question.stem}</Text>
          {question.options?.map((opt, i) => {
            const label = optionLabels[i] || String(i);
            const isCorrectOpt = label === correctAnswer;
            const isUserOpt = label === userAnswer;
            return (
              <View
                key={i}
                style={[
                  s.optionRow,
                  isCorrectOpt && s.optionCorrect,
                  isUserOpt && !isCorrectOpt && s.optionWrong,
                ]}
              >
                <View style={[
                  s.optionBadge,
                  isCorrectOpt ? s.optionBadgeCorrect : isUserOpt ? s.optionBadgeWrong : {},
                ]}>
                  <Text style={[
                    s.optionBadgeTxt,
                    (isCorrectOpt || isUserOpt) && s.optionBadgeTxtWhite,
                  ]}>
                    {label}
                  </Text>
                </View>
                <Text style={[
                  s.optionTxt,
                  isCorrectOpt && s.optionTxtCorrect,
                  isUserOpt && !isCorrectOpt && s.optionTxtWrong,
                ]}>
                  {opt}
                </Text>
                {isCorrectOpt && <Text style={s.checkMark}>✓</Text>}
                {isUserOpt && !isCorrectOpt && <Text style={s.crossMark}>✗</Text>}
              </View>
            );
          })}
        </Card>
      )}

      {/* ====== Tab切换 ====== */}
      <View style={s.tabBar}>
        <TouchableOpacity
          style={[s.tabItem, activeTab === 'basic' && s.tabActive]}
          onPress={() => setActiveTab('basic')}
        >
          <Text style={[s.tabTxt, activeTab === 'basic' && s.tabTxtActive]}>基础解析</Text>
          {activeTab === 'basic' && <View style={s.tabIndicator} />}
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[s.tabItem, activeTab === 'ai' && s.tabActive]}
          onPress={handleSwitchToAI}
        >
          <Text style={[s.tabTxt, activeTab === 'ai' && s.tabTxtActive]}>AI深度解析</Text>
          {activeTab === 'ai' && <View style={s.tabIndicator} />}
          <Badge text="AI" variant="vip" size="tiny" style={{ marginLeft: 4 }} />
        </TouchableOpacity>
      </View>

      {/* ====== 基础解析内容 ====== */}
      {activeTab === 'basic' && (
        <ScrollView contentContainerStyle={s.scrollPad} showsVerticalScrollIndicator={false}>
          <Card variant="default" style={s.card}>
            {/* 正确答案大字 */}
            <View style={s.correctBox}>
              <Text style={s.correctLabel}>正确答案</Text>
              <Text style={s.correctBig}>{correctAnswer}</Text>
            </View>
            <View style={s.divider} />

            {/* 要点提示 — 使用服务端真实数据 */}
            <Text style={s.sectionTitle}>💡 要点提示</Text>
            {points.map((p, i) => (
              <View key={i} style={s.pointRow}>
                <Text style={s.bullet}>•</Text>
                <Text style={s.pointTxt}>{p}</Text>
              </View>
            ))}

            <View style={s.divider} />

            {/* 知识标签 — 使用服务端真实数据 */}
            <Text style={s.sectionTitle}>📎 知识点</Text>
            <View style={s.tagsRow}>
              {knowledgeTags.map((t, i) => (
                <Tag key={i} label={t} variant="default" size="md" />
              ))}
            </View>

            <View style={s.divider} />

            {/* AI升级引导横幅 */}
            <TouchableOpacity activeOpacity={0.8} onPress={handleSwitchToAI}
                              style={s.upgradeBanner}>
              <View style={s.bannerInner}>
                <Text style={s.bannerIcon}>🤖</Text>
                <View style={s.bannerBody}>
                  <Text style={s.bannerTitle}>AI老师为你深度剖析本题</Text>
                  <Text style={s.bannerDesc}>步骤拆解 · 错误归因 · 关联考点</Text>
                </View>
                <Text style={s.bannerArrow}>›</Text>
              </View>
            </TouchableOpacity>

            <Text style={s.disclaimer}>以上为基础解析，仅供参考学习</Text>
          </Card>
        </ScrollView>
      )}

      {/* ====== AI深度解析内容 ====== */}
      {activeTab === 'ai' && (
        <View style={s.aiArea}>
          {aiLoading ? (
            <View style={s.aiLoadWrap}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
              <Text style={s.aiLoadTxt}>AI正在分析本题...</Text>
            </View>
          ) : aiError && !aiContent ? (
            /* AI 请求失败 */
            <View style={s.aiLoadWrap}>
              <Text style={s.aiErrorTxt}>{aiError}</Text>
              <TouchableOpacity onPress={() => { setAiError(null); handleSwitchToAI(); }} style={s.retryBtn}>
                <Text style={s.retryBtnTxt}>重新尝试</Text>
              </TouchableOpacity>
            </View>
          ) : isMember ? (
            /* 会员：完整展示 */
            <ScrollView contentContainerStyle={s.scrollPad}>
              <Card variant="default" style={s.card}>
                <Text style={s.aiText}>{aiContent || 'AI解析加载中...'}</Text>
                <Text style={s.aiDisclaimer}>
                  ⚠️ 以上内容由AI生成仅供参考，请以教材为准
                </Text>
              </Card>
            </ScrollView>
          ) : (
            /* 免费用户：遮罩 */
            <>
              <Card variant="default" style={[s.card, s.previewCard] as any}>
                <Text numberOfLines={2} style={s.previewTxt}>
                  {aiContent || `AI将为您逐步拆解"${questionKnowledgeArea || '本题'}"的解题思路，分析错误原因，关联相关考点...`}
                </Text>
              </Card>
              
              <View style={s.maskOverlay}>
                <View style={s.blurLayer} />
                <View style={s.promptBox}>
                  <Text style={s.promptTitle}>开通AI会员查看完整解析</Text>
                  <Text style={s.promptDesc}>步骤拆解 · 错误归因 · 关联考点 · 拓展延伸</Text>
                  <Button title="立即开通 ¥49/月" variant="primary"
                          onPress={() => navigation.navigate('Membership')}
                          style={s.upgradeBtn} />
                  <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={s.skipTxt}>暂不升级</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </>
          )}
        </View>
      )}
    </SafeAreaView>
  );
};

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  
  navbar: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16,
    paddingVertical: 14, backgroundColor: '#FFFFFF',
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme.colors.border,
  },
  navBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  back: { fontSize: 28, color: theme.colors.textPrimary },
  navTitle: { fontSize: 17, fontWeight: '600', color: theme.colors.textPrimary },

  resultCard: { marginHorizontal: 16, marginTop: 14, padding: 16 },
  resultBadge: { alignSelf: 'flex-start', paddingVertical: 6, paddingHorizontal: 14, borderRadius: 16 },
  resultTxt: { fontSize: 15, fontWeight: '600' },
  answerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  answerLabel: { fontSize: 14, color: theme.colors.textSecondary, marginRight: 8 },
  answerVal: { fontSize: 18, fontWeight: '700' },
  green: { color: theme.colors.success },
  red: { color: theme.colors.danger },

  // 题目原文卡片
  questionCard: { marginHorizontal: 16, marginTop: 12, padding: 16 },
  questionHeader: { flexDirection: 'row', marginBottom: 10 },
  questionMeta: { fontSize: 12, color: theme.colors.textTertiary },
  questionStem: { fontSize: 16, fontWeight: '500', lineHeight: 26, color: theme.colors.textPrimary, marginBottom: 14 },
  optionRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 12,
    marginBottom: 6, borderRadius: 10, backgroundColor: theme.colors.background,
  },
  optionCorrect: { backgroundColor: '#E8F8EE' },
  optionWrong: { backgroundColor: '#FDEEEE' },
  optionBadge: {
    width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center',
    backgroundColor: '#E5E5E5', marginRight: 10,
  },
  optionBadgeCorrect: { backgroundColor: theme.colors.success },
  optionBadgeWrong: { backgroundColor: theme.colors.danger },
  optionBadgeTxt: { fontSize: 13, fontWeight: '700', color: theme.colors.textSecondary },
  optionBadgeTxtWhite: { color: '#FFFFFF' },
  optionTxt: { fontSize: 15, flex: 1, color: theme.colors.textPrimary },
  optionTxtCorrect: { color: theme.colors.success, fontWeight: '600' },
  optionTxtWrong: { color: theme.colors.danger },
  checkMark: { fontSize: 16, color: theme.colors.success, marginLeft: 6 },
  crossMark: { fontSize: 16, color: theme.colors.danger, marginLeft: 6 },

  tabBar: {
    flexDirection: 'row', backgroundColor: '#FFFFFF', borderRadius: 10,
    marginHorizontal: 16, marginTop: 14, overflow: 'hidden',
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme.colors.border,
  },
  tabItem: { flex: 1, alignItems: 'center', paddingVertical: 13, position: 'relative' },
  tabActive: {},
  tabTxt: { fontSize: 15, color: theme.colors.textSecondary, fontWeight: '500' },
  tabTxtActive: { color: theme.colors.primary, fontWeight: '600' },
  tabIndicator: {
    position: 'absolute', bottom: 0, left: '25%', width: '50%', height: 2.5,
    backgroundColor: theme.colors.primary, borderRadius: 1.5,
  },

  scrollPad: { paddingHorizontal: 16, paddingBottom: 30 },
  card: { padding: 16 },

  correctBox: { alignItems: 'center', paddingVertical: 20 },
  correctLabel: { fontSize: 14, color: theme.colors.textSecondary, marginBottom: 8 },
  correctBig: { fontSize: 48, fontWeight: '700', color: theme.colors.primary, letterSpacing: 8 },
  divider: { height: 1, backgroundColor: theme.colors.divider, marginVertical: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: theme.colors.textPrimary, marginBottom: 12 },
  pointRow: { flexDirection: 'row', marginBottom: 10 },
  bullet: { fontSize: 16, color: theme.colors.primary, marginRight: 8, marginTop: 2 },
  pointTxt: { fontSize: 15, lineHeight: 23, color: theme.colors.textSecondary, flex: 1 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },

  upgradeBanner: { borderRadius: 12, overflow: 'hidden' },
  bannerInner: {
    flexDirection: 'row', alignItems: 'center', padding: 16,
    backgroundColor: '#667eea',
  },
  bannerIcon: { fontSize: 26, marginRight: 12 },
  bannerBody: { flex: 1 },
  bannerTitle: { fontSize: 15, fontWeight: '600', color: '#FFF' },
  bannerDesc: { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 4 },
  bannerArrow: { fontSize: 24, color: '#FFF', marginLeft: 8 },
  disclaimer: {
    textAlign: 'center', fontSize: 11, color: theme.colors.textTertiary, marginTop: 20, paddingBottom: 4,
  },

  // AI区域
  aiArea: { flex: 1 },
  aiLoadWrap: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  aiLoadTxt: { marginTop: 12, fontSize: 14, color: theme.colors.textSecondary },
  aiErrorTxt: { fontSize: 14, color: theme.colors.textSecondary, marginBottom: 16, textAlign: 'center', paddingHorizontal: 32 },
  retryBtn: { paddingVertical: 10, paddingHorizontal: 28, borderRadius: 20, backgroundColor: theme.colors.primary },
  retryBtnTxt: { fontSize: 14, fontWeight: '600', color: '#FFFFFF' },
  aiText: { fontSize: 15, lineHeight: 26, color: theme.colors.textSecondary },
  aiDisclaimer: {
    textAlign: 'center', fontSize: 11, color: theme.colors.textTertiary,
    marginTop: 24, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.divider,
  },

  previewCard: {},
  previewTxt: { fontSize: 15, lineHeight: 24, color: theme.colors.textSecondary },
  maskOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.85)',
    justifyContent: 'center', alignItems: 'center',
  },
  blurLayer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(247,247,247,0.6)',
  },
  promptBox: {
    backgroundColor: '#FFFFFF', padding: 28, borderRadius: 16,
    alignItems: 'center', width: '80%',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12,
    elevation: 8,
  },
  promptTitle: { fontSize: 17, fontWeight: '600', color: theme.colors.textPrimary, marginBottom: 8 },
  promptDesc: { fontSize: 13, color: theme.colors.textTertiary, marginBottom: 20, textAlign: 'center' },
  upgradeBtn: { width: '100%', marginBottom: 12 },
  skipTxt: { fontSize: 14, color: theme.colors.textTertiary, marginTop: 8 },
});

export default ExplanationScreen;
