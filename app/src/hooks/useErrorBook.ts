/**
 * useErrorBook Hook — 错题本数据操作
 *
 * 封装错题本的全部业务逻辑：
 * - 概览统计（总数/今日新增/正确率）
 * - 按知识领域分组的折叠列表
 * - 标记已掌握 → 连续答对2次自动触发
 * - 左滑删除
 * - 清空已掌握错题
 *
 * 依赖：
 * - errorService — API 请求
 * - useAuthStore   — 获取 userId
 */
import { useState, useCallback, useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { errorService } from '../services/errorService';

/** 错题项 */
export interface ErrorItem {
  id: string;
  questionId: string;
  knowledgeArea: string;
  questionSummary: string;   // 题目摘要（截断）
  answer: string;            // 正确答案
  status: 'ACTIVE' | 'MASTERED';
  wrongCount: number;
  correctCount: number;
  lastReviewedAt: string | null;
  createdAt: string;
}

/** 概览统计 */
export interface ErrorOverview {
  totalCount: number;
  todayNewCount: number;
  activeCount: number;
  masteredCount: number;
  overallCorrectRate: number;
}

/** 按领域分组的错题 */
export interface ErrorGroup {
  knowledgeArea: string;
  label: string;            // 中文名称
  color: string;            // 领域对应颜色
  activeCount: number;
  totalCount: number;
  correctRate: number;
  items: ErrorItem[];
  /** 领域内错题正确率 */
}

/** 筛选条件类型 */
export type ErrorFilterStatus = 'ACTIVE' | 'MASTERED' | 'ALL';
/** 排序方式 */
export type ErrorSortBy = 'newest' | 'oldest' | 'mostWrong';

export function useErrorBook() {
  const userId = useAuthStore((s) => s.user?.id);

  // ====== State ======
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [overview, setOverview] = useState<ErrorOverview>({
    totalCount: 0,
    todayNewCount: 0,
    activeCount: 0,
    masteredCount: 0,
    overallCorrectRate: 0,
  });

  const [groups, setGroups] = useState<ErrorGroup[]>([]);
  const [expandedAreas, setExpandedAreas] = useState<Set<string>>(new Set());

  /** 当前筛选状态 */
  const [filterStatus, setFilterStatus] = useState<ErrorFilterStatus>('ACTIVE');

  // ====== 加载概览 ======
  const loadOverview = useCallback(async () => {
    if (!userId) return;

    try {
      const res = await errorService.getOverview();
      if (res.data) {
        setOverview({
          totalCount: res.data.totalCount || 0,
          todayNewCount: res.data.todayNewCount || 0,
          activeCount: res.data.activeCount || 0,
          masteredCount: res.data.masteredCount || 0,
          overallCorrectRate: res.data.overallCorrectRate || 0,
        });
      }
    } catch (e: any) {
      console.warn('[useErrorBook] 加载概览失败:', e.message);
    }
  }, [userId]);

  // ====== 加载错题列表 ======
  const loadErrors = useCallback(async (statusFilter?: ErrorFilterStatus) => {
    if (!userId) return;

    const status = statusFilter ?? filterStatus;
    setLoading(true);
    setError(null);

    try {
      const params: any = {
        status: status === 'ALL' ? undefined : status,
        pageSize: 200, // 一次加载全部
      };

      const res = await errorService.getErrorList(params);

      if (res.data?.items) {
        const items: ErrorItem[] = res.data.items.map((item: any) => ({
          id: item.id,
          questionId: item.questionId,
          knowledgeArea: item.knowledgeArea || '',
          questionSummary: item.questionSummary || item.question?.stem?.slice(0, 50) || '题目摘要',
          answer: item.answer || item.question?.answer || '',
          status: item.status || 'ACTIVE',
          wrongCount: item.wrongCount || 0,
          correctCount: item.correctCount || 0,
          lastReviewedAt: item.lastReviewedAt || null,
          createdAt: item.createdAt || '',
        }));

        // 按领域分组
        const grouped = groupByArea(items);
        setGroups(grouped);
      } else {
        setGroups([]);
      }
    } catch (e: any) {
      setError(e.message || '加载错题列表失败');
      setGroups([]);
    } finally {
      setLoading(false);
    }
  }, [userId, filterStatus]);

  // ====== 按领域分组 ======
  function groupByArea(items: ErrorItem[]): ErrorGroup[] {
    const areaMap = new Map<string, ErrorItem[]>();

    for (const item of items) {
      const key = item.knowledgeArea || 'unknown';
      if (!areaMap.has(key)) areaMap.set(key, []);
      areaMap.get(key)!.push(item);
    }

    const result: ErrorGroup[] = [];
    for (const [area, areaItems] of areaMap) {
      const activeItems = areaItems.filter(i => i.status === 'ACTIVE');
      const correctOnes = areaItems.filter(i => i.correctCount > 0);
      result.push({
        knowledgeArea: area,
        label: area, // 中文名由 Constants 映射
        color: '#006EFF',
        activeCount: activeItems.length,
        totalCount: areaItems.length,
        correctRate: areaItems.length > 0
          ? Math.round((correctOnes.length / areaItems.length) * 100)
          : 0,
        items: areaItems,
      });
    }

    // 默认按活跃错题数降序
    result.sort((a, b) => b.activeCount - a.activeCount);
    return result;
  }

  // ====== 标记已掌握 ======
  const markAsMastered = useCallback(async (errorId: string) => {
    try {
      await errorService.markAsMastered(errorId);

      // 乐观更新：从列表移除
      setGroups(prev => prev.map(g => ({
        ...g,
        items: g.items.filter(i => i.id !== errorId),
        activeCount: g.items.filter(i => i.id !== errorId && i.status === 'ACTIVE').length,
        totalCount: g.items.filter(i => i.id !== errorId).length,
      })).filter(g => g.items.length > 0));

      // 更新概览
      setOverview(prev => ({
        ...prev,
        activeCount: Math.max(0, prev.activeCount - 1),
        masteredCount: prev.masteredCount + 1,
      }));
    } catch (e: any) {
      console.error('[useErrorBook] 标记已掌握失败:', e.message);
      loadErrors(); // 失败则重新加载
    }
  }, [loadErrors]);

  // ====== 删除错题 ======
  const deleteError = useCallback(async (errorId: string) => {
    try {
      await errorService.deleteError(errorId);

      // 乐观更新
      setGroups(prev => prev.map(g => ({
        ...g,
        items: g.items.filter(i => i.id !== errorId),
        activeCount: g.items.filter(i => i.id !== errorId && i.status === 'ACTIVE').length,
        totalCount: g.items.filter(i => i.id !== errorId).length,
      })).filter(g => g.items.length > 0));

      setOverview(prev => ({
        ...prev,
        totalCount: Math.max(0, prev.totalCount - 1),
        activeCount: Math.max(0, prev.activeCount - 1),
      }));
    } catch (e: any) {
      console.error('[useErrorBook] 删除失败:', e.message);
      loadErrors();
    }
  }, [loadErrors]);

  // ====== 清空已掌握 ======
  const clearMastered = useCallback(async () => {
    try {
      await errorService.clearMasteredErrors();
      setOverview(prev => ({ ...prev, masteredCount: 0 }));
      loadErrors();
    } catch (e: any) {
      console.error('[useErrorBook] 清空已掌握失败:', e.message);
    }
  }, [loadErrors]);

  // ====== 切换筛选状态 ======
  const changeFilter = useCallback((status: ErrorFilterStatus) => {
    setFilterStatus(status);
    loadErrors(status);
  }, [loadErrors]);

  // ====== 展开/收起领域分组 ======
  const toggleAreaExpand = useCallback((area: string) => {
    setExpandedAreas(prev => {
      const next = new Set(prev);
      if (next.has(area)) {
        next.delete(area);
      } else {
        next.add(area);
      }
      return next;
    });
  }, []);

  /** 展开全部 */
  const expandAll = useCallback(() => {
    setExpandedAreas(new Set(groups.map(g => g.knowledgeArea)));
  }, [groups]);

  /** 收起全部 */
  const collapseAll = useCallback(() => {
    setExpandedAreas(new Set());
  }, []);

  // ====== 初始化加载 ======
  useEffect(() => {
    if (userId) {
      loadOverview();
      loadErrors();
    }
  }, [userId]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    // --- 数据 ---
    /** 概览统计 */
    overview,
    /** 按领域分组的错题列表 */
    groups,
    /** 已展开的领域集合 */
    expandedAreas,

    // --- 状态 ---
    loading,
    error,
    /** 当前筛选状态 */
    filterStatus,

    // --- 操作 ---
    /** 刷新概览统计 */
    refreshOverview: loadOverview,
    /** 刷新错题列表 */
    refreshErrors: loadErrors,
    /** 标记为已掌握 */
    markAsMastered,
    /** 删除单条错题 */
    deleteError,
    /** 清空全部已掌握错题 */
    clearMastered,
    /** 切换筛选状态（ACTIVE/MASTERED/ALL） */
    changeFilter,
    /** 展开/收起某个领域分组 */
    toggleAreaExpand,
    /** 展开全部领域 */
    expandAll,
    /** 收起全部领域 */
    collapseAll,
  };
}

export default useErrorBook;
