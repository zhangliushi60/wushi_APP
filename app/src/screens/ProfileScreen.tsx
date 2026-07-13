/**
 * ProfileScreen 个人中心页（基础版 - Week 1）
 * 展示用户信息、学习统计、功能入口列表
 */
import React, { useCallback, useMemo, useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  Alert, Image, SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/navigationTypes';
import { Colors, Typography, Spacing, BorderRadius } from '../constants/theme';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { useAuthStore } from '../stores/authStore';
import { UserProfile, MemberType } from '../types/user.types';
import { formatNumber } from '../utils/formatters';
import { userService } from '../services/userService';

type NavigationProp = StackNavigationProp<RootStackParamList>;

export function ProfileScreen() {
  const navigation = useNavigation<NavigationProp>();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  // 学习统计
  const [stats, setStats] = useState<{
    totalAnswers: number;
    accuracy: number;
    activeErrorCount: number;
    masteredCount: number;
  } | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // 计算学习天数
  const studyDays = useMemo(() => {
    if (!user?.createdAt) return 0;
    const created = new Date(user.createdAt);
    const now = new Date();
    return Math.max(1, Math.ceil((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24)));
  }, [user?.createdAt]);

  // 获取学习统计
  useEffect(() => {
    if (!user) { setStatsLoading(false); return; }
    setStatsLoading(true);
    userService.getStats()
      .then(res => { if (res.success) setStats(res.data); })
      .catch(() => { setStats(null); })
      .finally(() => setStatsLoading(false));
  }, [user?.id]);

  /** 统计值展示：加载中→… / 失败→-- / 成功→数值 */
  const statVal = (val: string | number | undefined, fallback = '--') =>
    statsLoading ? '…' : (val !== undefined && val !== null ? String(val) : fallback);

  /** 会员徽章配置 */
  const memberBadge = useMemo(() => {
    if (!user) return null;
    switch (user.memberType) {
      case 'PAID':
        return <Badge label="VIP会员" variant="vip" size="md" />;
      case 'TRIAL':
        return <Badge label="体验中" variant="trial" size="md" />;
      default:
        return <Badge label="免费版" variant="default" size="md" />;
    }
  }, [user]);

  /** 处理退出登录 */
  const handleLogout = useCallback(async () => {
    Alert.alert(
      '退出登录',
      '确定要退出当前账号吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定退出',
          style: 'destructive',
          onPress: async () => {
            try {
              const { authService } = await import('../services/authService');
              await authService.logout();
              setUser(null);
              navigation.reset({
                index: 0,
                routes: [{ name: 'Login' }],
              });
            } catch (err) {
              const msg = (err as any)?.message || String(err);
              console.warn('[Logout] 失败:', msg);
              Alert.alert('退出失败', '退出登录失败，请重试');
            }
          },
        },
      ]
    );
  }, [navigation, setUser]);

  /** 渲染功能入口列表项 */
  const renderMenuItem = (item: MenuItemProps) => (
    <TouchableOpacity key={item.id} style={styles.menuItem} activeOpacity={0.7} onPress={item.onPress}>
      <View style={styles.menuLeft}>
        <Text style={styles.menuIcon}>{item.icon}</Text>
        <Text style={styles.menuLabel}>{item.label}</Text>
      </View>
      <Text style={styles.menuArrow}>›</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* ====== 用户信息卡 ====== */}
        <Card variant="shadow" padding={0}>
          <View style={styles.profileCard}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarPlaceholder}>{user?.nickname?.charAt(0) || '?'}</Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.nickname}>{user?.nickname || '未登录'}</Text>
              <Text style={styles.phone}>{user ? `+${(user.phone).replace(/(\d{3})\d{4}/, '$1****')}` : '点击登录'}</Text>
            </View>
            {memberBadge}
          </View>
          
          {/* 学习天数 */}
          <View style={styles.studyDaysBar}>
            <Text style={styles.studyDaysLabel}>已学习</Text>
            <Text style={styles.studyDaysValue}>{studyDays} 天</Text>
          </View>
        </Card>

        {/* ====== 学习统计数据卡 ====== */}
        <Card variant="shadow">
          <View style={styles.statsGrid}>
            {renderStatItem('总答题数', statVal(stats?.totalAnswers), Colors.primary.blue)}
            {renderStatItem('正确率', statsLoading ? '…' : (stats ? `${stats.accuracy}%` : '--'), Colors.functional.success)}
            {renderStatItem('错题数', statVal(stats?.activeErrorCount), Colors.functional.error)}
            {renderStatItem('已掌握', statVal(stats?.masteredCount), Colors.primary.orange)}
          </View>
        </Card>

        {/* ====== 功能入口列表 ====== */}
        <Card padding={0}>
          {/* 学习工具组 */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>学习工具</Text>
          </View>
          {[
            { id: 'errorbook', icon: '📒', label: '错题本', onPress: () => navigation.navigate('ErrorBook') },
            { id: 'favorites', icon: '⭐', label: '我的收藏', onPress: () => Alert.alert('提示', '功能开发中，敬请期待') },
          ].map(renderMenuItem)}

          <View style={styles.divider} />

          {/* 会员服务组 */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>会员服务</Text>
          </View>
          {[
            { 
              id: 'membership', 
              icon: user?.memberType !== 'FREE' ? '👑' : '💎', 
              label: user?.memberType !== 'PAID' ? '开通会员' : '管理会员', 
              onPress: () => navigation.navigate('Membership', { source: 'profile' }) 
            },
            { id: 'orders', icon: '🧾', label: '我的订单', onPress: () => Alert.alert('提示', '功能开发中，敬请期待') },
          ].map(renderMenuItem)}

          <View style={styles.divider} />

          {/* 设置组 */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>设置</Text>
          </View>
          {[
            { id: 'about', icon: 'ℹ️', label: '关于无师', onPress: () => Alert.alert('关于无师', '无师APP v1.0.0\nAI私教，助你高效备考') },
            { id: 'logout', icon: '', label: '退出登录', onPress: handleLogout, isDestructive: true },
          ].filter(Boolean).map(item => item.isDestructive ? (
            <TouchableOpacity
              key={item.id}
              style={[styles.menuItem, styles.menuItemDestructive]}
              activeOpacity={0.7}
              onPress={item.onPress}
            >
              <Text style={styles.menuLabelDestructive}>{item.label}</Text>
            </TouchableOpacity>
          ) : renderMenuItem(item))}
        </Card>

        {/* 底部留白 */}
        <View style={{ height: Spacing.xxxxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

/** 统计项子组件 */
function renderStatItem(label: string, value: string, color: string) {
  return (
    <View style={styles.statItem}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

interface MenuItemProps {
  id: string;
  icon?: string;
  label: string;
  onPress: () => void;
  isDestructive?: boolean;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.page,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingTop: Spacing.md,
  },

  // 用户卡片
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  avatarCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary.blue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  avatarPlaceholder: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.xl,
    fontWeight: 'bold',
  },
  userInfo: {
    flex: 1,
  },
  nickname: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
  },
  phone: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginTop: 2,
  },
  studyDaysBar: {
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
  },
  studyDaysLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginRight: Spacing.sm,
  },
  studyDaysValue: {
    fontSize: Typography.fontSize.md,
    fontWeight: '600',
    color: Colors.primary.orange,
  },

  // 统计数据
  statsGrid: {
    flexDirection: 'row',
    paddingVertical: Spacing.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    marginTop: 4,
  },

  // 功能菜单
  sectionHeader: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: '#FAFAFA',
  },
  sectionTitle: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.quaternary,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border.light,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    fontSize: Typography.fontSize.lg,
    marginRight: Spacing.md,
  },
  menuLabel: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.primary,
  },
  menuArrow: {
    fontSize: Typography.fontSize.lg,
    color: Colors.text.quaternary,
  },
  menuItemDestructive: {
    justifyContent: 'center',
  },
  menuLabelDestructive: {
    fontSize: Typography.fontSize.md,
    color: Colors.functional.error,
  },
});
