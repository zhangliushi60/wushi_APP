/**
 * 章节列表页
 * 
 * 展示十大知识领域，每个领域显示：
 * - 彩色圆点标识领域色
 * - 领域名称
 * - 进度条 + 正确率百分比
 * - 点击展开子章节信息
 * 
 * 顶部有总体进度统计卡片
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { theme } from '../constants/theme';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Tag } from '../components/Tag';
import { ProgressBar } from '../components/ProgressBar';
import { LoadingState } from '../components/LoadingState';

import quizService from '../services/quizService';
import type { ChapterItem, ChapterSummary } from '../types/quiz.types';
import type { RootStackParamList } from '../navigation/navigationTypes';

type NavigationProps = StackNavigationProp<RootStackParamList, 'ChapterList'>;

interface ChapterListItem extends ChapterItem {
  isExpanded: boolean;
}

export const ChapterListScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProps>();
  
  // 状态
  const [summary, setSummary] = useState<ChapterSummary | null>(null);
  const [chapters, setChapters] = useState<ChapterListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // 加载章节列表数据
  const loadChapters = useCallback(async (isRefresh = false) => {
    if (!isRefresh) setLoading(true);
    setLoadError(null);
    try {
      const res = await quizService.getChapters();
      setSummary(res.data.summary);
      // 为每个章节添加展开状态
      setChapters(res.data.chapters.map(c => ({ ...c, isExpanded: false })));
    } catch (error: any) {
      const msg = error?.message || String(error);
      console.warn('[ChapterList] 加载失败:', msg);
      setLoadError('章节加载失败，请检查网络后重试');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadChapters();
  }, [loadChapters]);

  // 下拉刷新
  const onRefresh = () => {
    setRefreshing(true);
    loadChapters(true);
  };

  // 展开/折叠章节
  const toggleExpand = (index: number) => {
    setChapters(prev => prev.map((c, i) => 
      i === index ? { ...c, isExpanded: !c.isExpanded } : c
    ));
  };

  // 进入刷题页面
  const handleStartQuiz = (chapterId: string, chapterName: string) => {
    navigation.navigate('Quiz', { chapterId, chapterName });
  };

  // 渲染头部总览卡片
  const renderHeader = () => (
    <View style={styles.headerSection}>
      {/* 总体进度卡片 */}
      <Card variant="shadow" style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>📊 综合知识 · 学习概览</Text>
        <View style={styles.summaryRow}>
          <View style={styles.summaryStat}>
            <Text style={styles.summaryNum}>{summary?.totalQuestions || 0}</Text>
            <Text style={styles.summaryLabel}>总题数</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryStat}>
            <Text style={styles.summaryNum}>{summary?.answeredCount || 0}</Text>
            <Text style={styles.summaryLabel}>已答</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryStat}>
            <Text style={[styles.summaryNum, { color: theme.colors.success }]}>{summary?.overallAccuracy || 0}%</Text>
            <Text style={styles.summaryLabel}>正确率</Text>
          </View>
        </View>
        <ProgressBar
          progress={summary?.overallProgress || 0}
          color={theme.colors.primary}
          height={8}
          style={{ marginTop: 12 }}
        />
        <Text style={styles.progressLabel}>
          整体进度 {summary?.answeredCount || 0}/{summary?.totalQuestions || 0}
        </Text>
      </Card>

      <Text style={styles.sectionTitle}>选择知识领域开始练习</Text>
    </View>
  );

  // 渲染单个章节项
  const renderItem = ({ item, index }: { item: ChapterListItem; index: number }) => (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => toggleExpand(index)}
      onLongPress={() => handleStartQuiz(item.id, item.name)}
    >
      <Card variant="default" style={([
        styles.chapterCard,
        item.answeredCount > 0 && styles.chapterCardActive,
      ] as any)}>
        <View style={styles.chapterRow}>
          {/* 领域色点 */}
          <View style={[styles.colorDot, { backgroundColor: item.color }]} />
          
          {/* 领域名称和进度 */}
          <View style={styles.chapterInfo}>
            <View style={styles.chapterNameRow}>
              <Text style={styles.chapterName} numberOfLines={1}>
                {item.name}
              </Text>
              <Badge
                variant="default"
                size="small"
                text={`${item.totalQuestions}题`}
              />
            </View>
            
            {/* 进度条 */}
            <View style={styles.progressRow}>
              <ProgressBar
                progress={item.progress}
                color={item.color}
                height={6}
                style={{ flex: 1 }}
              />
              <Text style={[styles.accuracyText, { color: item.color }]}>
                {item.accuracy > 0 ? `${item.accuracy}%` : '未开始'}
              </Text>
            </View>
            
            {/* 已答数量提示 */}
            {item.answeredCount > 0 && (
              <Text style={styles.hintText}>
                已答 {item.answeredCount}/{item.totalQuestions} 题，
                正确 {item.correctCount} 道
              </Text>
            )}
          </View>

          {/* 展开/收起箭头 */}
          <Text style={[styles.arrow, { transform: [{ rotate: item.isExpanded ? '90deg' : '0deg' }] }]}>›</Text>
        </View>

        {/* 展开后的子信息 */}
        {item.isExpanded && (
          <View style={styles.expandedContent}>
            <View style={styles.expandedStats}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{item.totalQuestions}</Text>
                <Text style={styles.statKey}>题目数</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{item.correctCount}</Text>
                <Text style={styles.statKey}>正确</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: theme.colors.danger }]}>
                  {item.answeredCount - item.correctCount}
                </Text>
                <Text style={styles.statKey}>错误</Text>
              </View>
            </View>
            <TouchableOpacity
              activeOpacity={0.8}
              style={[styles.startButton, { backgroundColor: item.color }]}
              onPress={() => handleStartQuiz(item.id, item.name)}
            >
              <Text style={styles.startButtonText}>
                {item.answeredCount > 0 ? '继续练习' : '开始练习'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </Card>
    </TouchableOpacity>
  );

  // 加载中状态
  if (loading && !refreshing) {
    return <LoadingState type="skeleton" />;
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* 自定义导航栏 */}
      <View style={styles.navbar}>
        <Text style={styles.navTitle}>综合知识</Text>
      </View>

      {/* 加载错误提示 */}
      {loadError && !refreshing ? (
        <TouchableOpacity style={styles.errorBanner} onPress={onRefresh} activeOpacity={0.8}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorTxt}>{loadError}</Text>
          <Text style={styles.errorRetry}>点击重试</Text>
        </TouchableOpacity>
      ) : null}

      {/* 章节列表 */}
      <FlatList
        data={chapters}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={renderHeader}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
          />
        }
        ListEmptyComponent={
          !loading && chapters.length === 0 ? (
            <LoadingState type="empty" message="暂无题库数据" />
          ) : null
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  navbar: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border,
  },
  navTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: theme.colors.textPrimary,
  },
  headerSection: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  summaryCard: {
    padding: 16,
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    marginBottom: 14,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  summaryStat: {
    alignItems: 'center',
    flex: 1,
  },
  summaryNum: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  summaryLabel: {
    fontSize: 12,
    color: theme.colors.textTertiary,
    marginTop: 4,
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: theme.colors.divider,
  },
  progressLabel: {
    fontSize: 12,
    color: theme.colors.textTertiary,
    textAlign: 'right',
    marginTop: 6,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginTop: 20,
    marginBottom: 12,
  },

  listContent: {
    paddingBottom: 32,
  },

  chapterCard: {
    marginBottom: 10,
    overflow: 'hidden',
  },
  chapterCardActive: {
    borderColor: theme.colors.border,
    borderWidth: 1,
  },
  chapterRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12,
  },
  chapterInfo: {
    flex: 1,
  },
  chapterNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  chapterName: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.textPrimary,
    flex: 1,
    marginRight: 8,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  accuracyText: {
    fontSize: 13,
    fontWeight: '500',
    marginLeft: 10,
    minWidth: 50,
    textAlign: 'right',
  },
  hintText: {
    fontSize: 11,
    color: theme.colors.textTertiary,
    marginTop: 6,
  },
  arrow: {
    fontSize: 22,
    color: theme.colors.textTertiary,
    marginLeft: 8,
  },

  expandedContent: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.divider,
  },
  expandedStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 14,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.textPrimary,
  },
  statKey: {
    fontSize: 11,
    color: theme.colors.textTertiary,
    marginTop: 2,
  },
  startButton: {
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  startButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  // Error banner
  errorBanner: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF3E0', paddingVertical: 10, paddingHorizontal: 16,
    marginHorizontal: 16, borderRadius: 10, marginBottom: 8,
  },
  errorIcon: { fontSize: 16, marginRight: 8 },
  errorTxt: { flex: 1, fontSize: 13, color: '#E65100' },
  errorRetry: { fontSize: 12, fontWeight: '600', color: theme.colors.primaryBlue, marginLeft: 8 },
});

export default ChapterListScreen;
