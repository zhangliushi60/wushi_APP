/**
 * OnboardingScreen - 首次启动引导页
 * 千人千面核心入口：收集考试类型、备考时间、薄弱领域
 */
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
  ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { theme } from '../constants/theme';
import { Button } from '../components/Button';
import { usePlanStore } from '../stores/planStore';
import {
  EXAM_TYPES, STUDY_TIME_OPTIONS, KNOWLEDGE_AREAS,
  type ExamType,
} from '../types/plan.types';

const STEP_COUNT = 3;

export const OnboardingScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const savePreferences = usePlanStore(s => s.savePreferences);
  const generateTodayPlan = usePlanStore(s => s.generateTodayPlan);

  const [step, setStep] = useState(0);
  const [examType, setExamType] = useState<ExamType | null>(null);
  const [availableMinutes, setAvailableMinutes] = useState(60);
  const [weakAreas, setWeakAreas] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const toggleWeakArea = (area: string) => {
    setWeakAreas(prev =>
      prev.includes(area) ? prev.filter(a => a !== area) : [...prev, area],
    );
  };

  const canNext = (): boolean => {
    if (step === 0) return !!examType;
    if (step === 1) return availableMinutes > 0;
    if (step === 2) return weakAreas.length >= 2;
    return true;
  };

  const handleNext = () => {
    if (step < STEP_COUNT - 1) {
      setStep(step + 1);
    }
  };

  const handleComplete = async () => {
    if (!examType || weakAreas.length < 2) return;
    setSaving(true);
    try {
      // 1. 保存偏好（失败则中断，不跳转主页）
      const saved = await savePreferences({
        examType,
        availableMinutesPerDay: availableMinutes,
        weakAreas,
        learningGoal: 'PASS',
      });
      if (!saved) {
        Alert.alert('保存失败', '偏好保存失败，请检查网络后重试');
        return;
      }
      // 2. 生成首个计划（失败不阻断，仅提示）
      const plan = await generateTodayPlan();
      if (!plan) {
        Alert.alert('提示', '备考计划生成中，进入主页后可刷新查看');
      }
      // 3. 跳转主页
      navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
    } catch (e: any) {
      Alert.alert('出错了', e?.message || '请检查网络后重试');
    } finally {
      setSaving(false);
    }
  };

  const renderStep0 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepIcon}>🎯</Text>
      <Text style={styles.stepTitle}>选择你的考试目标</Text>
      <Text style={styles.stepDesc}>AI 将根据考试类型为你定制专属备考策略</Text>
      <View style={styles.optionsWrap}>
        {EXAM_TYPES.map(type => (
          <TouchableOpacity
            key={type}
            activeOpacity={0.7}
            style={[styles.optionBtn, examType === type && styles.optionBtnActive]}
            onPress={() => setExamType(type)}
          >
            <Text style={[styles.optionText, examType === type && styles.optionTextActive]}>
              {type}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderStep1 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepIcon}>⏰</Text>
      <Text style={styles.stepTitle}>每天可用学习时间</Text>
      <Text style={styles.stepDesc}>根据你的时间安排，AI 会合理分配每一天的学习任务</Text>
      <View style={styles.timeGrid}>
        {STUDY_TIME_OPTIONS.map(opt => (
          <TouchableOpacity
            key={opt.value}
            activeOpacity={0.7}
            style={[styles.timeBtn, availableMinutes === opt.value && styles.optionBtnActive]}
            onPress={() => setAvailableMinutes(opt.value)}
          >
            <Text style={[styles.timeLabel, availableMinutes === opt.value && styles.optionTextActive]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepIcon}>🎓</Text>
      <Text style={styles.stepTitle}>选择你的薄弱领域</Text>
      <Text style={styles.stepDesc}>请选择 2 个以上你感觉最薄弱的知识领域</Text>
      <Text style={styles.stepHint}>已选 {weakAreas.length} 个，至少选 2 个</Text>
      <View style={styles.tagsWrap}>
        {KNOWLEDGE_AREAS.map(area => {
          const active = weakAreas.includes(area);
          return (
            <TouchableOpacity
              key={area}
              activeOpacity={0.7}
              style={[styles.tagBtn, active && styles.tagBtnActive]}
              onPress={() => toggleWeakArea(area)}
            >
              <Text style={[styles.tagText, active && styles.tagTextActive]}>
                {active ? '✓ ' : '+ '}{area}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  const renderStep = () => {
    switch (step) {
      case 0: return renderStep0();
      case 1: return renderStep1();
      case 2: return renderStep2();
      default: return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 进度指示器 */}
      <View style={styles.progressBar}>
        {Array.from({ length: STEP_COUNT }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.progressDot,
              i <= step ? styles.progressDotActive : styles.progressDotInactive,
            ]}
          />
        ))}
      </View>

      {/* 步骤内容 */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {renderStep()}
      </ScrollView>

      {/* 底部按钮 */}
      <View style={styles.bottomBar}>
        {step > 0 && (
          <TouchableOpacity style={styles.backBtn} onPress={() => setStep(step - 1)}>
            <Text style={styles.backText}>上一步</Text>
          </TouchableOpacity>
        )}
        {step < STEP_COUNT - 1 ? (
          <Button
            title="下一步"
            variant="primary"
            size="lg"
            block
            disabled={!canNext()}
            onPress={handleNext}
            style={styles.nextBtn}
          />
        ) : (
          <Button
            title={saving ? '正在生成专属计划...' : '开始我的备考之旅'}
            variant="primary"
            size="lg"
            block
            disabled={!canNext() || saving}
            onPress={handleComplete}
            style={styles.nextBtn}
          />
        )}
      </View>
      {saving && (
        <View style={styles.savingOverlay}>
          <ActivityIndicator size="large" color={theme.colors.primaryBlue} />
          <Text style={styles.savingText}>AI 正在为你生成专属备考计划...</Text>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  scrollContent: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 20 },
  progressBar: {
    flexDirection: 'row', justifyContent: 'center',
    paddingVertical: 16, gap: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border,
  },
  progressDot: { width: 40, height: 4, borderRadius: 2 },
  progressDotActive: { backgroundColor: theme.colors.primaryBlue },
  progressDotInactive: { backgroundColor: theme.colors.border },

  // 步骤内容
  stepContent: { flex: 1, alignItems: 'center', paddingTop: 40 },
  stepIcon: { fontSize: 56, marginBottom: 16 },
  stepTitle: { fontSize: 22, fontWeight: '700', color: theme.colors.textPrimary, marginBottom: 8, textAlign: 'center' },
  stepDesc: { fontSize: 14, color: theme.colors.textTertiary, textAlign: 'center', marginBottom: 32, lineHeight: 21 },
  stepHint: { fontSize: 12, color: theme.colors.primaryBlue, marginBottom: 16 },

  // 选项按钮
  optionsWrap: { width: '100%', gap: 12 },
  optionBtn: {
    paddingVertical: 16, paddingHorizontal: 20,
    borderRadius: 12, backgroundColor: '#FFFFFF',
    borderWidth: 2, borderColor: theme.colors.border,
  },
  optionBtnActive: { borderColor: theme.colors.primaryBlue, backgroundColor: '#EBF4FF' },
  optionText: { fontSize: 15, fontWeight: '600', color: theme.colors.textPrimary, textAlign: 'center' },
  optionTextActive: { color: theme.colors.primaryBlue },

  // 时间选项
  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, width: '100%' },
  timeBtn: {
    width: '30%', paddingVertical: 14,
    borderRadius: 12, backgroundColor: '#FFFFFF',
    borderWidth: 2, borderColor: theme.colors.border,
    alignItems: 'center',
  },
  timeLabel: { fontSize: 15, fontWeight: '600', color: theme.colors.textPrimary },

  // 标签选择
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, width: '100%' },
  tagBtn: {
    paddingVertical: 10, paddingHorizontal: 16,
    borderRadius: 20, backgroundColor: '#FFFFFF',
    borderWidth: 1.5, borderColor: theme.colors.borderLight,
  },
  tagBtnActive: { borderColor: theme.colors.primaryBlue, backgroundColor: '#EBF4FF' },
  tagText: { fontSize: 13, color: theme.colors.textSecondary },
  tagTextActive: { color: theme.colors.primaryBlue, fontWeight: '600' },

  // 底部按钮
  bottomBar: {
    flexDirection: 'row', alignItems: 'center',
    padding: 20, paddingBottom: 32, gap: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.border,
  },
  backBtn: { paddingVertical: 14, paddingHorizontal: 20 },
  backText: { fontSize: 15, color: theme.colors.textTertiary },
  nextBtn: { flex: 1 },

  // 保存中
  savingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center', justifyContent: 'center',
    zIndex: 100,
  },
  savingText: {
    marginTop: 16, fontSize: 15, fontWeight: '600',
    color: theme.colors.primaryBlue,
  },
});

export default OnboardingScreen;
