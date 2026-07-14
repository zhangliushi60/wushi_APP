/**
 * 首页 - 千人千面动态学习枢纽
 *
 * Block 1: 用户问候区 — 头像+昵称+学习天数 + 会员标识
 * Block 2: 今日AI备考计划 — 千人千面核心（任务列表+打卡+反馈）
 * Block 3: 四宫格统计卡 — 今日答题/正确率/累计题数/连续天数
 * Block 4: 三科入口卡片区 — 综合(可点)/案例(占位)/论文(占位)
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView,
  ScrollView, RefreshControl, Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';

import type { RootStackParamList } from '../navigation/navigationTypes';

import { theme } from '../constants/theme';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { LoadingState } from '../components/LoadingState';
import { TodayPlanCard } from '../components/TodayPlanCard';

import homeService from '../services/homeService';
import { useAuthStore } from '../stores/authStore';
import { usePlanStore } from '../stores/planStore';

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const user = useAuthStore((s) => s.user);
  const loadTodayPlan = usePlanStore((s) => s.loadTodayPlan);

  const [dash, setDash] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (r = false) => {
    if (!r) setLoading(true);
    setError(null);
    try {
      const [homeRes] = await Promise.all([
        homeService.getDashboard(),
        loadTodayPlan(), // 加载今日备考计划
      ]);
      setDash(homeRes.data);
    } catch (e: any) {
      const msg = e?.message || String(e);
      console.warn('[Home] 加载失败:', msg);
      setError('数据加载失败，请检查网络后下拉刷新重试');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [loadTodayPlan]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    loadData(true);
  }, [loadData]);

  if (loading && !refreshing && !dash) {
    return <SafeAreaView style={s.container}><LoadingState type="skeleton" /></SafeAreaView>;
  }

  return (
    <SafeAreaView style={s.container}>
      <ScrollView
        contentContainerStyle={s.scrollPad}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary]}
          />
        }
      >
        {/* 加载错误提示 */}
        {error && !refreshing ? (
          <TouchableOpacity style={s.errorBanner} onPress={handleRefresh} activeOpacity={0.8}>
            <Text style={s.errorIcon}>⚠️</Text>
            <Text style={s.errorTxt}>{error}</Text>
            <Text style={s.errorRetry}>点击重试</Text>
          </TouchableOpacity>
        ) : null}

        {/* Block 1: 问候区 */}
        <View style={s.greet}>
          <View style={s.avatarWrap}>
            <View style={s.avatar}>
              <Text style={s.avTxt}>{user?.nickname?.charAt(0) || '同'}</Text>
            </View>
            <View style={s.userRight}>
              <Text style={s.greetTxt}>
                {dash?.greeting || '好'}，
                <Text style={s.nickTxt}>{user?.nickname || '同学'}</Text>
              </Text>
              <Badge
                text={`已学${dash?.stats?.streakDays ?? 0}天`}
                variant="trial" size="small"
              />
            </View>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Membership')}>
            <Badge
              text={
                user?.memberType === 'PAID' ? 'VIP' :
                user?.memberType === 'TRIAL' ? '体验中' : '免费版'
              }
              variant={user?.memberType === 'PAID' ? 'vip' : 'default'}
              size="small"
            />
          </TouchableOpacity>
        </View>

        {/* Block 2: 今日AI备考计划 — 千人千面核心 */}
        <TodayPlanCard />

        {/* Block 3: 四宫格统计 */}
        <Card variant="shadow" style={s.statsCard}>
          <View style={s.grid}>
            <Stat num={dash?.stats?.todayAnswered || 0} label="今日答题" c={theme.colors.primaryBlue} />
            <Stat num={`${dash?.stats?.todayAccuracy || 0}%`} label="正确率" c={theme.colors.primaryGreen} />
            <Stat num={dash?.stats?.totalAnswered || 0} label="累计题数" c={theme.colors.primaryOrange} />
            <Stat num={`${dash?.stats?.streakDays ?? 0}`} label="连续天数" icon="🔥" c="#FA9D3B" />
          </View>
        </Card>

        {/* Block 4: 三科入口 */}
        <View style={s.sec}>
          <Text style={s.secTitle}>选择科目开始学习</Text>
          <View style={s.row}>
            {(dash?.subjects || []).map((sub: any) => (
              <TouchableOpacity
                key={sub.id}
                activeOpacity={sub.available ? 0.8 : 1}
                onPress={sub.available ? () => navigation.navigate('ChapterList' as never) : undefined}
                style={[s.sCard, !sub.available && s.dis]}
              >
                {sub.available ? (
                  <>
                    <View style={[s.cHead, { backgroundColor: theme.colors.primaryBlue }]}>
                      <Text style={s.cIcon}>{sub.icon}</Text>
                      <Text style={s.cName}>{sub.name}</Text>
                    </View>
                    <View style={s.cBody}>
                      <Text style={s.progNum}>{sub.progress || 0}%</Text>
                      <Text style={s.progLbl}>正确率{sub.accuracy || 0}%</Text>
                      <Button title="继续练习" variant="primary" size="sm" style={s.goBtn} />
                    </View>
                  </>
                ) : (
                  <>
                    <View style={[s.cHead, { backgroundColor: '#F5F5F5' }]}>
                      <Text style={[s.cIcon, { opacity: 0.4 }]}>{sub.icon}</Text>
                      <Text style={[s.cName, { color: '#888' }]}>{sub.name}</Text>
                    </View>
                    <View style={[s.cBody, { alignItems: 'center', justifyContent: 'center' }]}>
                      <Text>🔒</Text>
                      <Text style={s.csTxt}>{sub.comingSoonText || '即将上线'}</Text>
                    </View>
                  </>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 今日建议 */}
        <Card variant="default" style={s.tip}>
          <Text style={s.tipTitle}>💡 今日建议</Text>
          <Text style={s.tipTxt}>
            {(dash?.stats?.todayAnswered || 0) === 0
              ? '今天还没开始练习，完成上方计划中的练习任务开始刷题！'
              : (dash?.stats?.todayAccuracy || 0) >= 80
                ? '正确率很高，可以挑战错题本巩固薄弱点。'
                : '继续保持！重点关注错误率高的领域。'}
          </Text>
        </Card>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const Stat = ({ num, label, c, icon }: {
  num: number | string; label: string; c?: string; icon?: string;
}) => (
  <View style={s.si}>
    {icon ? <Text style={s.sIcon}>{icon}</Text> :
      <Text style={[s.sNum, c ? { color: c } : undefined]}>{num}</Text>}
    <Text style={s.sLbl}>{label}</Text>
  </View>
);

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  scrollPad: { paddingHorizontal: 16, paddingTop: 14 },

  greet: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  avatarWrap: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: theme.colors.primaryBlue, justifyContent: 'center', alignItems: 'center' },
  avTxt: { fontSize: 18, fontWeight: '600', color: '#FFF' },
  userRight: { marginLeft: 12 },
  greetTxt: { fontSize: 15, color: theme.colors.textPrimary },
  nickTxt: { fontWeight: '600' },

  statsCard: { padding: 16, borderRadius: 16 },
  grid: { flexDirection: 'row', justifyContent: 'space-around' },
  si: { alignItems: 'center' },
  sNum: { fontSize: 24, fontWeight: '700' },
  sIcon: { fontSize: 22 },
  sLbl: { fontSize: 11, color: theme.colors.textTertiary, marginTop: 4 },

  sec: { marginTop: 20 },
  secTitle: { fontSize: 15, fontWeight: '600', color: theme.colors.textPrimary, marginBottom: 14 },
  row: { gap: 10 },
  sCard: {
    flex: 1, borderRadius: 14, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 8, elevation: 4,
  },
  dis: { opacity: 0.7 },
  cHead: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 6 },
  cIcon: { fontSize: 20 }, cName: { fontSize: 15, fontWeight: '600', color: '#FFF' },
  cBody: { padding: 12, paddingTop: 8 },
  progNum: { fontSize: 22, fontWeight: '700', color: theme.colors.primaryBlue, textAlign: 'center' },
  progLbl: { fontSize: 11, color: theme.colors.textTertiary, textAlign: 'center', marginTop: 2 },
  goBtn: { marginTop: 8 },
  csTxt: { fontSize: 13, color: theme.colors.textTertiary, marginTop: 4 },

  tip: { padding: 16, marginTop: 16, borderRadius: 12 },
  tipTitle: { fontSize: 14, fontWeight: '600', color: theme.colors.textPrimary, marginBottom: 6 },
  tipTxt: { fontSize: 14, lineHeight: 21, color: theme.colors.textSecondary },

  // Error banner
  errorBanner: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF3E0', padding: 12, borderRadius: 10,
    marginBottom: 12,
  },
  errorIcon: { fontSize: 16, marginRight: 8 },
  errorTxt: { flex: 1, fontSize: 13, color: '#E65100' },
  errorRetry: { fontSize: 12, fontWeight: '600', color: theme.colors.primaryBlue, marginLeft: 8 },
});

export default HomeScreen;
