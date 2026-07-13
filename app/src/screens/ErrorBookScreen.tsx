/**
 * 错题本页面
 * 
 * 展示按十大知识领域分组的错题列表：
 * - 导航栏 + "已掌握"筛选开关
 * - 统计概览卡(总错题+今日新增+近期正确率)
 * - Accordion手风琴分组折叠列表
 * - 左滑操作(掌握/删除) + "去复习"跳转
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView,
  ScrollView, RefreshControl, Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { theme } from '../constants/theme';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { ProgressBar } from '../components/ProgressBar';
import { LoadingState } from '../components/LoadingState';

import errorService from '../services/errorService';
import type { RootStackParamList } from '../navigation/navigationTypes';

type NavigationProps = StackNavigationProp<RootStackParamList, 'ErrorBook'>;

export const ErrorBookScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProps>();
  
  // 状态
  const [overview, setOverview] = useState<any>(null);
  const [groups, setGroups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showMastered, setShowMastered] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Set<number>>(new Set());

  const loadData = useCallback(async (isRefresh = false) => {
    if (!isRefresh) setLoading(true);
    setLoadError(null);
    try {
      const [ovRes, listRes] = await Promise.all([
        errorService.getOverview(),
        errorService.getErrorList({ status: showMastered ? 'ALL' : 'ACTIVE' }),
      ]);
      setOverview(ovRes.data);
      setGroups(listRes.data?.groups || []);
    } catch (e: any) {
      const msg = e?.message || String(e) || '加载失败';
      console.warn('[ErrorBook] 加载失败:', msg);
      setLoadError(msg);
    }
    finally { setLoading(false); setRefreshing(false); }
  }, [showMastered]);

  useEffect(() => { loadData(); }, [loadData]);

  const toggleGroup = (i: number) => setExpandedGroups(prev => {
    const n = new Set(prev); n.has(i) ? n.delete(i) : n.add(i); return n;
  });

  const handleMarkMastered = async (id: string) => {
    try { await errorService.markAsMastered(id); loadData(); }
    catch (e: any) { Alert.alert('操作失败', '标记掌握失败，请重试'); }
  };

  const handleDelete = (id: string) => Alert.alert('确认删除', '确定删除？', [
    { text: '取消', style: 'cancel' },
    { text: '删除', style: 'destructive', onPress: async () => {
      try { await errorService.deleteError(id); loadData(); }
      catch (e: any) { Alert.alert('删除失败', '删除错题失败，请重试'); }
    }},
  ]);

  if (loading && !refreshing) return <LoadingState type="spinner" message="加载错题本..." fullScreen />;

  if (loadError && groups.length === 0) {
    return (
      <SafeAreaView style={s.container}>
        <View style={s.navbar}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={s.navBtn}>
            <Text style={s.back}>‹</Text>
          </TouchableOpacity>
          <Text style={s.navTitle}>错题本</Text>
          <View style={{ width: 44 }} />
        </View>
        <LoadingState type="empty" message={`加载失败：${loadError}`} />
        <TouchableOpacity onPress={() => loadData()} style={s.retryBtn}>
          <Text style={s.retryTxt}>点击重试</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.container}>
      {/* 导航栏 */}
      <View style={s.navbar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.navBtn}>
          <Text style={s.back}>‹</Text>
        </TouchableOpacity>
        <Text style={s.navTitle}>错题本</Text>
        <TouchableOpacity activeOpacity={0.7}
                          onPress={() => setShowMastered(!showMastered)}
                          style={[s.filtBtn, showMastered && s.filtActive]}>
          <Text style={[s.filtTxt, showMastered && s.filtTxtActive]}>
            {showMastered ? '全部' : '进行中'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={s.scrollPad} refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(true); }}
                        colors={[theme.colors.primary]} />
      }>
        {/* 统计概览 */}
        <Card variant="shadow" style={s.ovCard}>
          <View style={s.ovMain}>
            <View style={s.ovLeft}>
              <Text style={s.totalNum}>{overview?.total || 0}</Text>
              <Text style={s.totalLbl}>道错题</Text>
            </View>
            <View style={s.ovRight}>
              <View style={s.ovStat}><Text style={s.ovStatNum}>{overview?.todayNew || 0}</Text><Text style={s.ovStatLbl}>今日新增</Text></View>
              <View style={s.ovDiv} />
              <View style={s.ovStat}><Text style={[s.ovStatNum, s.green]}>{overview?.recentAccuracy || 0}%</Text><Text style={s.ovStatLbl}>正确率</Text></View>
            </View>
          </View>
          {(overview?.total > 0) && (
            <>
              <ProgressBar progress={(overview.mastered / overview.total) * 100} color={theme.colors.success} height={6}
                           style={{ marginTop: 14 }} />
              <Text style={s.hint}>已掌握 {overview.mastered}/{overview.total}</Text>
            </>
          )}
          {(overview?.mastered > 0) && (
            <TouchableOpacity onPress={() => Alert.alert('清空已掌握', `确定清空${overview.mastered}道？`, [
              { text: '取消', style: 'cancel' },
              { text: '清空', style: 'destructive', onPress: async () => {
                try { await errorService.clearMasteredErrors(); loadData(); }
                catch (e: any) { Alert.alert('清空失败', '清空已掌握题目失败，请重试'); }
              }},
            ])} style={s.clearBtn}><Text style={s.clearTxt}>清空已掌握</Text></TouchableOpacity>
          )}
        </Card>

        {/* 分组标题 */}
        <View style={s.secHead}>
          <Text style={s.secTitle}>按领域查看</Text>
          <Text style={s.secCount}>{groups.length} 个领域</Text>
        </View>

        {/* 分组列表 */}
        {groups.length === 0 ? (
          <LoadingState type="empty" message="暂无错题记录，继续保持！" />
        ) : groups.map((g, gi) => (
          <Card key={g.areaId} variant="default" style={s.grpCard}>
            <TouchableOpacity activeOpacity={0.7} onPress={() => toggleGroup(gi)} style={s.grpHead}>
              <View style={s.grpInfo}>
                <View style={[s.dot, { backgroundColor: g.areaColor }]} />
                <Text style={s.areaName}>{g.areaName}</Text>
                <Badge text={`${g.activeCount}`} variant="danger" size="small" />
              </View>
              <View style={s.grpMeta}>
                {g.masteredCount > 0 && <Text style={s.mstrd}>掌握{g.masteredCount}</Text>}
                <Text style={[s.arrow, { transform: [{ rotate: expandedGroups.has(gi) ? '180deg': '0deg' }] }]}>▼</Text>
              </View>
            </TouchableOpacity>

            {expandedGroups.has(gi) && (
              <View style={s.itemsArea}>
                {g.items.length === 0 ? (
                  <Text style={s.emptyGrp}>该领域暂无错题</Text>
                ) : g.items.map((item: any) => (
                  <View key={item.id} style={s.itemWrap}>
                    <TouchableOpacity activeOpacity={0.7} style={s.itemCard}
                      onPress={() => {
                        // 跳转到对应章节刷题
                        if (g.areaId) {
                          (navigation as any).navigate('Quiz', {
                            chapterId: g.areaId,
                            chapterName: g.areaName,
                          });
                        }
                      }}>
                      <View style={s.itemTop}>
                        <Text numberOfLines={2} style={s.itemTitle}>{extractStem(item.questionPreview?.content)}</Text>
                        <Badge text={`错${item.wrongCount}`} variant={item.wrongCount>=3?'danger':'default'}
                               size="small" style={{marginLeft:8, flexShrink:0}} />
                      </View>
                      <View style={s.itemBot}>
                        <Text style={s.itemDate}>{fmtDate(item.lastReviewedAt||item.createdAt)}</Text>
                        {item.status === 'MASTERED' && <Badge text="已掌握" variant="vip" size="tiny" />}
                      </View>
                    </TouchableOpacity>
                    <View style={s.itemActs}>
                      {item.status !== 'MASTERED' && (
                        <TouchableOpacity onPress={()=>handleMarkMastered(item.id)} style={s.actBtnM}>
                          <Text style={s.actTxtM}>掌握</Text>
                        </TouchableOpacity>
                      )}
                      <TouchableOpacity onPress={()=>handleDelete(item.id)} style={s.actBtnD}>
                        <Text style={s.actTxtD}>删除</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </Card>
        ))}
        
        <View style={{height:40}}/>
      </ScrollView>
    </SafeAreaView>
  );
};

// 工具函数
function extractStem(content: any): string {
  if (!content) return '(题目不可用)';
  try { const c=typeof content==='string'?JSON.parse(content):content; return c.stem || String(content).slice(0,80)||'...'; }
  catch{ return String(content).slice(0,80)||'...'; }
}

function fmtDate(ds: Date|string): string {
  if (!ds) return '';
  const d=new Date(ds), now=new Date(), diff=Math.floor((now.getTime()-d.getTime())/86400000);
  if(diff===0) return '今天'; if(diff===1) return '昨天'; if(diff<7) return `${diff}天前`;
  return `${d.getMonth()+1}/${d.getDate()}`;
}

const s = StyleSheet.create({
  container:{flex:1,backgroundColor:theme.colors.background},
  navbar:{flexDirection:'row',alignItems:'center',paddingHorizontal:16,paddingVertical:14,
           backgroundColor:'#FFF',borderBottomWidth:StyleSheet.hairlineWidth,borderBottomColor:theme.colors.border},
  navBtn:{width:44,height:44,justifyContent:'center',alignItems:'center'},
  back:{fontSize:28,color:theme.colors.textPrimary},
  navTitle:{fontSize:17,fontWeight:'600',color:theme.colors.textPrimary,flex:1},
  filtBtn:{paddingHorizontal:12,paddingVertical:5,borderRadius:14,borderWidth:1,borderColor:theme.colors.border},
  filtActive:{backgroundColor:theme.colors.primary},
  filtTxt:{fontSize:12,color:theme.colors.textSecondary,fontWeight:'500'},
  filtTxtActive:{color:'#FFF'},
  scrollPad:{paddingHorizontal:16,paddingTop:14},

  ovCard:{padding:16}, ovMain:{flexDirection:'row',alignItems:'center'},
  ovLeft:{alignItems:'center',paddingRight:20,borderRightWidth:StyleSheet.hairlineWidth,borderRightColor:theme.colors.divider},
  totalNum:{fontSize:36,fontWeight:'700',color:theme.colors.danger},
  totalLbl:{fontSize:13,color:theme.colors.textTertiary,marginTop:2},
  ovRight:{flex:1,flexDirection:'row',paddingLeft:16},
  ovStat:{flex:1,alignItems:'center'}, ovStatNum:{fontSize:18,fontWeight:'600',color:theme.colors.textPrimary},
  ovStatLbl:{fontSize:11,color:theme.colors.textTertiary,marginTop:3},
  ovDiv:{width:1,backgroundColor:theme.colors.divider,marginHorizontal:8},
  green:{color:theme.colors.success},
  hint:{textAlign:'right',fontSize:11,color:theme.colors.textTertiary,marginTop:6},
  clearBtn:{alignSelf:'flex-start',marginTop:12,paddingVertical:6,paddingHorizontal:10},
  clearTxt:{fontSize:13,color:theme.colors.textTertiary},

  secHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:12,marginTop:8},
  secTitle:{fontSize:15,fontWeight:'600',color:theme.colors.textPrimary},
  secCount:{fontSize:13,color:theme.colors.textTertiary},

  grpCard:{marginBottom:10,overflow:'hidden'},
  grpHead:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingVertical:14,paddingHorizontal:4},
  grpInfo:{flexDirection:'row',alignItems:'center',flex:1},
  dot:{width:10,height:10,borderRadius:5,marginRight:10},
  areaName:{fontSize:15,fontWeight:'500',color:theme.colors.textPrimary,flex:1},
  grpMeta:{flexDirection:'row',alignItems:'center'},
  mstrd:{fontSize:12,color:theme.colors.success,marginRight:10},
  arrow:{fontSize:11,color:theme.colors.textTertiary},
  itemsArea:{borderTopWidth:StyleSheet.hairlineWidth,borderTopColor:theme.colors.divider,paddingTop:8},
  emptyGrp:{textAlign:'center',paddingVertical:16,fontSize:14,color:theme.colors.textTertiary},

  itemWrap:{marginBottom:8},
  itemCard:{backgroundColor:'#FFF',borderRadius:10,padding:12,
             shadowColor:'#000',shadowOffset:{width:0,height:1},shadowOpacity:0.06,shadowRadius:4,elevation:2},
  itemTop:{flexDirection:'row',alignItems:'flex-start'},
  itemTitle:{flex:1,fontSize:14,lineHeight:21,color:theme.colors.textSecondary},
  itemBot:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:8},
  itemDate:{fontSize:12,color:theme.colors.textTertiary},
  itemActs:{flexDirection:'row',justifyContent:'flex-end',gap:8,marginTop:-36,marginBottom:8,paddingRight:4},
  actBtnM:{paddingHorizontal:14,paddingVertical:6,borderRadius:6,backgroundColor:'#E8F8EE'},
  actTxtM:{fontSize:12,fontWeight:'600',color:theme.colors.success},
  actBtnD:{paddingHorizontal:14,paddingVertical:6,borderRadius:6,backgroundColor:'#FDEEEE'},
  actTxtD:{fontSize:12,fontWeight:'600',color:theme.colors.danger},
  retryBtn:{alignSelf:'center',paddingVertical:12,paddingHorizontal:28,borderRadius:20,backgroundColor:theme.colors.primary,marginTop:12},
  retryTxt:{fontSize:14,fontWeight:'600',color:'#FFF'},
});

export default ErrorBookScreen;
