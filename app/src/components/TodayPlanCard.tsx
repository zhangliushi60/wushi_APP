/**
 * TodayPlanCard - 首页今日备考计划卡片
 * 千人千面核心组件：展示AI生成的每日任务、打卡、反馈
 */
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { theme } from '../constants/theme';
import { Card } from './Card';
import { Button } from './Button';
import { ProgressBar } from './ProgressBar';
import { usePlanStore } from '../stores/planStore';
import type { StudyTask, FeedbackType } from '../types/plan.types';
import { TaskTypeIcon, TaskTypeLabel, FeedbackLabel } from '../types/plan.types';

interface Props {
  refreshing?: boolean;
}

export const TodayPlanCard: React.FC<Props> = ({ refreshing }) => {
  const navigation = useNavigation<any>();
  const todayPlan = usePlanStore(s => s.todayPlan);
  const loading = usePlanStore(s => s.loading);
  const error = usePlanStore(s => s.error);
  const clearError = usePlanStore(s => s.clearError);
  const generateTodayPlan = usePlanStore(s => s.generateTodayPlan);
  const completeTask = usePlanStore(s => s.completeTask);
  const submitFeedback = usePlanStore(s => s.submitFeedback);

  /** PRACTICE 任务导航到刷题页 */
  const navigateToQuiz = (chapterId: string, chapterName: string) => {
    try {
      navigation.navigate('Quiz', { chapterId, chapterName });
    } catch (e) {
      console.warn('[PlanCard] 导航失败:', e);
    }
  };

  // 空态：无计划时显示 AI 生成入口
  if (!todayPlan && !loading) {
    return (
      <Card variant="shadow" style={styles.card}>
        {/* 计划加载/生成失败 */}
        {error ? (
          <View style={styles.errorWrap}>
            <Text style={styles.errorText}>{error}</Text>
            <View style={styles.errorBtns}>
              <TouchableOpacity onPress={() => { clearError(); generateTodayPlan(); }}>
                <Text style={styles.errorRetry}>重试</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={clearError}>
                <Text style={styles.errorDismiss}>忽略</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyIcon}>🤖</Text>
            <Text style={styles.emptyTitle}>AI 备考计划</Text>
            <Text style={styles.emptyDesc}>
              还没有今日学习计划，让 AI 为你生成个性化的备考方案
            </Text>
            <Button
              title="生成今日计划"
              variant="primary"
              size="md"
              onPress={() => generateTodayPlan()}
              style={styles.generateBtn}
            />
          </View>
        )}
      </Card>
    );
  }

  if (!todayPlan) return null;

  const progress = todayPlan.totalTaskCount > 0
    ? todayPlan.completedTaskCount / todayPlan.totalTaskCount
    : 0;

  const isCompleted = todayPlan.status === 'COMPLETED';

  return (
    <Card variant="shadow" style={([styles.card, isCompleted && styles.completedCard] as any)}>
      {/* 概况标题 */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.dateText}>📅 今日计划</Text>
          {isCompleted && <Text style={styles.completedBadge}>已完成 ✓</Text>}
        </View>
        <Text style={styles.timeText}>
          {todayPlan.completedTaskCount}/{todayPlan.totalTaskCount} 项 · 约{todayPlan.totalEstimatedMinutes}分钟
        </Text>
      </View>

      {/* AI 学习主线 + 重点提示 */}
      {error ? (
        <TouchableOpacity style={styles.errorBanner} onPress={clearError} activeOpacity={0.8}>
          <Text style={styles.errorBannerText}>{error}</Text>
          <Text style={styles.errorDismissSmall}>✕</Text>
        </TouchableOpacity>
      ) : null}
      <View style={styles.aiTip}>
        <Text style={styles.aiTipIcon}>💡</Text>
        <View style={styles.aiTipContent}>
          {todayPlan.overview && (
            <Text style={styles.aiOverview}>{todayPlan.overview}</Text>
          )}
          {todayPlan.focusTip && (
            <Text style={styles.aiFocus}>{todayPlan.focusTip}</Text>
          )}
        </View>
      </View>

      {/* 进度条 */}
      <ProgressBar progress={progress} variant="blue" style={styles.progressBar} />

      {/* 任务列表 */}
      <View style={styles.taskList}>
        {todayPlan.tasks.map((task, idx) => (
          <PlanTaskItem
            key={task.id}
            task={task}
            isLast={idx === todayPlan.tasks.length - 1}
            onNavigateToQuiz={navigateToQuiz}
            onComplete={() => completeTask(task.id)}
            onFeedback={(fb) => submitFeedback(task.id, fb)}
          />
        ))}
      </View>

      {/* 全部完成时 */}  
      {isCompleted && (
        <View style={styles.doneWrap}>
          <Text style={styles.doneText}>🎉 今日计划全部完成！太棒了！</Text>
        </View>
      )}
    </Card>
  );
};

/**
 * 单个任务条目
 */
const PlanTaskItem: React.FC<{
  task: StudyTask;
  isLast: boolean;
  onNavigateToQuiz: (chapterId: string, chapterName: string) => void;
  onComplete: () => void;
  onFeedback: (feedback: FeedbackType) => void;
}> = ({ task, isLast, onNavigateToQuiz, onComplete, onFeedback }) => {
  const [showFeedback, setShowFeedback] = useState(false);

  const handleToggle = () => {
    if (!task.completed) {
      // PRACTICE 类型任务：跳转到刷题页
      if (task.type === 'PRACTICE' && task.knowledgeArea) {
        onNavigateToQuiz(task.chapterId || task.knowledgeArea, task.knowledgeArea);
        return;
      }
      // 其他类型任务：确认完成
      Alert.alert(
        '完成任务',
        `确认完成「${task.title}」吗？`,
        [
          { text: '取消', style: 'cancel' },
          { text: '确认完成', onPress: onComplete },
        ],
      );
    }
  };

  const handleFeedback = (feedback: FeedbackType) => {
    onFeedback(feedback);
    setShowFeedback(false);
  };

  return (
    <View style={styles.taskWrap}>
      <TouchableOpacity
        activeOpacity={0.7}
        style={[styles.taskItem, task.completed && styles.taskDone]}
        onPress={handleToggle}
      >
        {/* 左侧类型图标 */}
        <View style={[styles.taskIcon, task.completed && styles.taskIconDone]}>
          <Text style={styles.taskEmoji}>
            {task.completed ? '✅' : TaskTypeIcon[task.type]}
          </Text>
        </View>

        {/* 中间内容 */}
        <View style={styles.taskContent}>
          <Text style={[styles.taskTitle, task.completed && styles.taskTitleDone]}>
            {task.title}
          </Text>
          <View style={styles.taskMeta}>
            <Text style={styles.taskMetaText}>
              {TaskTypeLabel[task.type]}
            </Text>
            {task.knowledgeArea && (
              <Text style={styles.taskMetaText}> · {task.knowledgeArea}</Text>
            )}
            <Text style={styles.taskMetaText}> · {task.estimatedMinutes}分钟</Text>
            {task.questionCount > 0 && (
              <Text style={styles.taskMetaText}> · {task.questionCount}题</Text>
            )}
          </View>
          {task.description && !task.completed && (
            <Text style={styles.taskDesc} numberOfLines={2}>{task.description}</Text>
          )}
        </View>
      </TouchableOpacity>

      {/* 完成任务后显示反馈按钮 */}
      {task.completed && !task.feedback && (
        <View style={styles.feedbackRow}>
          {!showFeedback ? (
            <TouchableOpacity
              style={styles.feedbackPrompt}
              onPress={() => setShowFeedback(true)}
            >
              <Text style={styles.feedbackPromptText}>这个任务难度如何？反馈帮助AI调整计划 →</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.feedbackBtns}>
              {(['TOO_EASY', 'JUST_RIGHT', 'TOO_HARD'] as FeedbackType[]).map(fb => (
                <TouchableOpacity
                  key={fb}
                  style={[styles.fbBtn, fb === 'TOO_HARD' && styles.fbHard, fb === 'TOO_EASY' && styles.fbEasy]}
                  onPress={() => handleFeedback(fb)}
                >
                  <Text style={styles.fbText}>{FeedbackLabel[fb]}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      )}

      {/* 已反馈 */}
      {task.feedback && (
        <View style={styles.feedbackDone}>
          <Text style={styles.feedbackDoneText}>
            👍 已反馈：{FeedbackLabel[task.feedback]}
          </Text>
        </View>
      )}

      {!isLast && <View style={styles.taskDivider} />}
    </View>
  );
};

const styles = StyleSheet.create({
  card: { padding: 16, borderRadius: 16, marginBottom: 16 },
  completedCard: { borderColor: theme.colors.primaryGreen, borderWidth: 1 },

  // Header
  header: { marginBottom: 10 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dateText: { fontSize: 16, fontWeight: '700', color: theme.colors.textPrimary },
  completedBadge: {
    fontSize: 11, fontWeight: '600', color: theme.colors.primaryGreen,
    backgroundColor: theme.colors.successLight, paddingHorizontal: 8, paddingVertical: 2,
    borderRadius: 10, overflow: 'hidden',
  },
  timeText: { fontSize: 12, color: theme.colors.textTertiary, marginTop: 4 },

  // AI Tip
  aiTip: { flexDirection: 'row', backgroundColor: '#F0F7FF', padding: 12, borderRadius: 10, marginBottom: 12 },
  aiTipIcon: { fontSize: 18, marginRight: 8, marginTop: 1 },
  aiTipContent: { flex: 1 },
  aiOverview: { fontSize: 13, color: theme.colors.textPrimary, lineHeight: 19, marginBottom: 4 },
  aiFocus: { fontSize: 12, color: theme.colors.primaryBlue, fontWeight: '500' },

  // Progress
  progressBar: { marginBottom: 16 },

  // Empty
  emptyWrap: { alignItems: 'center', paddingVertical: 16 },
  emptyIcon: { fontSize: 40, marginBottom: 8 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.textPrimary, marginBottom: 4 },
  emptyDesc: { fontSize: 13, color: theme.colors.textTertiary, textAlign: 'center', marginBottom: 16, lineHeight: 19 },
  generateBtn: { minWidth: 200 },

  // Task List
  taskList: {},
  taskWrap: {},
  taskItem: { flexDirection: 'row', paddingVertical: 12 },
  taskDone: { opacity: 0.7 },
  taskIcon: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: theme.colors.fillLight,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 12,
  },
  taskIconDone: { backgroundColor: theme.colors.successLight },
  taskEmoji: { fontSize: 16 },
  taskContent: { flex: 1 },
  taskTitle: { fontSize: 14, fontWeight: '600', color: theme.colors.textPrimary },
  taskTitleDone: { color: theme.colors.textTertiary, textDecorationLine: 'line-through' },
  taskMeta: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 3 },
  taskMetaText: { fontSize: 11, color: theme.colors.textTertiary },
  taskDesc: { fontSize: 12, color: theme.colors.textSecondary, marginTop: 4, lineHeight: 17 },
  taskDivider: { height: StyleSheet.hairlineWidth, backgroundColor: theme.colors.borderLight, marginLeft: 48 },

  // Feedback
  feedbackRow: { paddingLeft: 48, paddingBottom: 8 },
  feedbackPrompt: { paddingVertical: 6 },
  feedbackPromptText: { fontSize: 12, color: theme.colors.primaryBlue },
  feedbackBtns: { flexDirection: 'row', gap: 8 },
  fbBtn: {
    paddingVertical: 6, paddingHorizontal: 12,
    borderRadius: 14, backgroundColor: theme.colors.fillLight,
    borderWidth: 1, borderColor: theme.colors.borderLight,
  },
  fbEasy: { backgroundColor: '#F0FFF4', borderColor: theme.colors.primaryGreen },
  fbHard: { backgroundColor: '#FFF0F0', borderColor: theme.colors.danger },
  fbText: { fontSize: 12, color: theme.colors.textSecondary },
  feedbackDone: { paddingLeft: 48, paddingBottom: 4 },
  feedbackDoneText: { fontSize: 11, color: theme.colors.primaryGreen },

  // Done state
  doneWrap: {
    marginTop: 12, paddingVertical: 12,
    backgroundColor: theme.colors.successLight,
    borderRadius: 10, alignItems: 'center',
  },
  doneText: { fontSize: 14, fontWeight: '600', color: theme.colors.primaryGreen },

  // Error states
  errorWrap: { paddingVertical: 12, alignItems: 'center' },
  errorText: { fontSize: 13, color: '#E65100', textAlign: 'center', marginBottom: 10 },
  errorBtns: { flexDirection: 'row', gap: 16 },
  errorRetry: { fontSize: 13, fontWeight: '600', color: theme.colors.primaryBlue },
  errorDismiss: { fontSize: 13, color: theme.colors.textTertiary },
  errorBanner: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF3E0', paddingVertical: 8, paddingHorizontal: 12,
    borderRadius: 8, marginBottom: 10,
  },
  errorBannerText: { flex: 1, fontSize: 12, color: '#E65100' },
  errorDismissSmall: { fontSize: 12, fontWeight: '600', color: '#E65100', marginLeft: 8 },
});

export default TodayPlanCard;
