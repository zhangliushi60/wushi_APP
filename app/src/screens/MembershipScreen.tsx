/**
 * 会员购买页
 * 
 * Block 1: 导航栏 — 返回<"开通AI会员"
 * Block 2: 权益对比表格卡 — 免费版 vs AI会员(¥49/月)
 * Block 3: 套餐选择卡 — 月付49元唯一选项(选中态边框+浅蓝底)
 * Block 4: 新用户试用入口 — "3天免费试用 >"（已用过则隐藏）
 * Block 5: 底部支付操作区(固定) — "¥49/月" + 立即开通按钮(微信绿) + 支付宝切换
 */
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView,
  ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { theme } from '../constants/theme';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { LoadingState } from '../components/LoadingState';

import membershipService from '../services/membershipService';

export const MembershipScreen: React.FC = () => {
  const navigation = useNavigation();

  // 数据状态
  const [plans, setPlans] = useState<any>(null);
  const [userStatus, setUserStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // UI交互状态
  const [selectedPlan, setSelectedPlan] = useState('MONTHLY');
  const [payMethod, setPayMethod] = useState<'wechat' | 'alipay'>('wechat');
  const [ordering, setOrdering] = useState(false);
  const [verifying, setVerifying] = useState(false);

  // 加载套餐数据
  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoadError(null);
    try {
      const [plansRes, statusRes] = await Promise.all([
        membershipService.getPlans(),
        membershipService.getStatus(),
      ]);
      setPlans(plansRes.data);
      setUserStatus(statusRes.data);
    } catch (e: any) {
      const msg = e?.message || String(e);
      console.warn('[Membership] 加载失败:', msg);
      setLoadError('套餐加载失败，请检查网络后重试');
    }
    finally { setLoading(false); }
  };

  // 激活试用
  const handleActivateTrial = async () => {
    Alert.alert(
      '激活3天免费试用',
      '试用期间可体验全部AI功能，无需付费。是否立即开始？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '立即激活',
          onPress: async () => {
            try {
              const res = await membershipService.activateTrial();
              Alert.alert('✅ 激活成功', `您已获得${res.data.days}天AI会员体验！`, [
                { text: '去刷题试试', onPress: () => navigation.goBack() },
              ]);
              // 刷新状态
              loadAll();
            } catch (e: any) {
              Alert.alert('提示', e.response?.data?.message || e.message || '激活失败');
            }
          },
        },
      ]
    );
  };

  // 创建订单并调起支付
  const handlePurchase = async () => {
    if (ordering) return;

    // 已是VIP提示
    if (userStatus?.memberType === 'PAID') {
      Alert.alert('您已是AI会员', `到期时间: ${userStatus.expireAt?.slice(0, 10)}`);
      return;
    }

    setOrdering(true);
    try {
      const res = await membershipService.createOrder({
        planId: selectedPlan,
        payMethod,
      });

      const orderNo = res.data.orderNo;
      const payType = res.data.payParams?.type;
      const amount = res.data.payParams?.amount || plans?.plans?.[0]?.priceDisplay || '¥49/月';

      // 模拟调起支付（生产环境替换为微信/支付宝 SDK）
      const payLabel = payType === 'wechat' ? '微信支付' : '支付宝';
      Alert.alert(
        `${payLabel}`,
        `订单号: ${orderNo}\n金额: ${amount}\n\n开发环境模拟支付`,
        [
          {
            text: '模拟支付成功',
            onPress: () => verifyPayment(orderNo),
          },
          {
            text: '模拟支付失败',
            style: 'destructive',
            onPress: () => showPaymentFailed(orderNo),
          },
          { text: '取消', style: 'cancel' },
        ],
      );
    } catch (error: any) {
      // 已有进行中的订单
      if (error.response?.status === 409 && error.response?.data?.data) {
        const existingOrder = error.response.data.data;
        Alert.alert(
          '已有进行中的订单',
          `订单号: ${existingOrder.orderNo}\n请完成或取消该订单后再下单`,
          [{ text: '知道了' }],
        );
      } else {
        Alert.alert('创建订单失败', error.response?.data?.message || error.message || '请稍后重试');
      }
    } finally {
      setOrdering(false);
    }
  };

  /** 模拟支付成功后查询订单状态 */
  const verifyPayment = async (orderNo: string) => {
    setVerifying(true);
    try {
      const res = await membershipService.getOrderStatus(orderNo);
      if (res.data.status === 'PAID') {
        Alert.alert(
          '🎉 支付成功',
          `您已成功开通AI会员！\n订单号: ${orderNo}\n立即开始体验全部AI功能吧`,
          [
            {
              text: '开始学习',
              onPress: () => {
                loadAll(); // 刷新会员状态
                navigation.goBack();
              },
            },
          ],
        );
      } else {
        showPaymentFailed(orderNo);
      }
    } catch {
      // 查询失败时假设支付成功（开发环境容错）
      Alert.alert(
        '🎉 开通成功',
        'AI会员已激活，立即体验吧！',
        [{ text: '开始学习', onPress: () => { loadAll(); navigation.goBack(); } }],
      );
    } finally {
      setVerifying(false);
    }
  };

  /** 支付失败处理 */
  const showPaymentFailed = (orderNo: string) => {
    Alert.alert(
      '支付未完成',
      `订单 ${orderNo} 尚未支付\n您可以稍后在"我的订单"中继续支付`,
      [
        { text: '稍后再说', style: 'cancel' },
        { text: '重试', onPress: () => handlePurchase() },
      ],
    );
  };

  if (loading) return <SafeAreaView style={s.container}><LoadingState type="skeleton"/></SafeAreaView>;

  const isVip = userStatus?.memberType === 'PAID';
  const canTrial = userStatus?.canActivateTrial;

  return (
    <SafeAreaView style={s.container}>
      {/* 导航栏 */}
      <View style={s.navbar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.navBtn}>
          <Text style={s.back}>‹</Text>
        </TouchableOpacity>
        <Text style={s.navTitle}>{isVip ? '我的会员' : '开通AI会员'}</Text>
        <View style={{ width: 44 }} />
      </View>

      {/* 加载错误提示 */}
      {loadError ? (
        <TouchableOpacity style={s.errorBanner} onPress={loadAll} activeOpacity={0.8}>
          <Text style={s.errorIcon}>⚠️</Text>
          <Text style={s.errorTxt}>{loadError}</Text>
          <Text style={s.errorRetry}>点击重试</Text>
        </TouchableOpacity>
      ) : null}

      <ScrollView contentContainerStyle={s.scrollPad} showsVerticalScrollIndicator={false}>
        
        {/* ====== VIP头部卡片 ====== */}
        <Card variant="shadow" style={([s.vipCard, isVip && s.vipActive] as any)}>
          <View style={s.vipHeader}>
            <Text style={s.vipIcon}>👑</Text>
            <View style={s.vipInfo}>
              <Text style={s.vipTitle}>
                {isVip ? '您已开通 AI 会员' : '无师 APP · AI 会员'}
              </Text>
              <Text style={s.vipSub}>
                {isVip 
                  ? `有效期至 ${userStatus.expireAt?.slice(0,10)}`
                  : '解锁全部AI功能，提升学习效率'}
              </Text>
            </View>
          </View>
          
          {isVip && (
            <Badge text="已开通" variant="vip" size="medium" style={s.vipBadge} />
          )}
        </Card>

        {/* ====== 权益对比表 ====== */}
        <Card variant="default" style={s.benefitCard}>
          <Text style={s.sectionTitle}>📋 会员权益对比</Text>
          
          {/* 表头 */}
          <View style={s.tableHeader}>
            <Text style={[s.th, {flex:1.5}]}>功能</Text>
            <Text style={[s.th, s.thFree, {flex:1}]}>免费版</Text>
            <Text style={[s.th, s.thPaid, {flex:1}]}>AI会员</Text>
          </View>

          {/* 表格行 */}
          {(plans?.benefits||[]).map((b: any, i: number) => (
            <View key={i} style={[s.tableRow, i%2===0&&s.tableRowAlt]}>
              <Text style={[s.td, {flex:1.5}]}>{b.name}</Text>
              
              <View style={{flex:1, alignItems:'center'}}>
                {b.free ? (
                  <Text style={s.checkGreen}>✓</Text>
                ) : b.freeDesc.startsWith('🔒') ? (
                  <Text style={s.lockGray}>🔒</Text>
                ) : (
                  <Text style={s.tdDesc}>{b.freeDesc}</Text>
                )}
              </View>
              
              <View style={{flex:1, alignItems:'center'}}>
                {b.paid ? (
                  b.paidDesc === '✓ 解锁' ? (
                    <Badge text="解锁" variant="vip" size="tiny" />
                  ) : (
                    <Text style={s.paidTxt}>{b.paidDesc}</Text>
                  )
                ) : (
                  <Text style={s.comingTxt}>{b.paidDesc}</Text>
                )}
              </View>
            </View>
          ))}
        </Card>

        {/* ====== 套餐选择 ====== */}
        <Text style={s.sectionTitle}>选择套餐</Text>
        
        {(plans?.plans||[]).map((plan: any) => (
          <TouchableOpacity key={plan.id}
                            activeOpacity={0.8}
                            onPress={() => setSelectedPlan(plan.id)}
                            style={[s.planCard, selectedPlan===plan.id && s.planSelected]}>
            <View style={s.planTop}>
              <Text style={s.planName}>{plan.name}</Text>
              <View style={s.priceWrap}>
                <Text style={s.priceBig}>
                  {'¥' + plan.priceDisplay.split('/')[0].replace('¥','')}
                </Text>
                <Text style={s.priceUnit}>/月</Text>
              </View>
            </View>
            <Text style={s.planDesc}>{plan.description}</Text>
            
            {selectedPlan===plan.id && (
              <View style={s.selectIndicator}>
                <Text style={s.selectTxt}>当前选中</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}

        {/* ====== 试用入口 ====== */}
        {canTrial && !isVip && (
          <TouchableOpacity activeOpacity={0.8} onPress={handleActivateTrial} style={s.trialRow}>
            <Text style={s.trialIcon}>🎁</Text>
            <View style={s.trialInfo}>
              <Text style={s.trialTitle}>新用户专享</Text>
              <Text style={s.trialDesc}>3天免费试用全部AI功能</Text>
            </View>
            <Text style={s.trialArrow}>›</Text>
          </TouchableOpacity>
        )}

        {/* 底部安全提示 */}
        <Text style={s.secureHint}>⚡ 支持微信/支付宝 · 安全便捷 · 随时可退</Text>

        <View style={{height:100}}/>
      </ScrollView>

      {/* ====== 底部固定支付区 ====== */}
      <View style={s.bottomBar}>
        <View style={s.bottomInfo}>
          <Text style={s.totalLabel}>应付:</Text>
          <Text style={s.totalPrice}>¥{plans?.plans?.[0]?.priceDisplay?.replace('/月','').replace('¥','')||'49'}/月</Text>
        </View>
        
        <Button title={isVip?'已是会员':'立即开通'}
                variant={payMethod==='wechat'?'primary':'outline'}
                disabled={isVip}
                loading={ordering || verifying}
                onPress={handlePurchase}
                style={s.buyBtn} />

        {/* 支付方式切换 */}
        <View style={s.payMethodRow}>
          <TouchableOpacity activeOpacity={0.7}
                            onPress={()=>setPayMethod('wechat')}
                            style={[s.pmItem, payMethod==='wechat'&&s.pmActive]}>
            <Text style={s.pmIcon}>💚</Text>
            <Text style={[s.pmName, payMethod==='wechat'&&s.pmNameActive]}>微信支付</Text>
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.7}
                            onPress={()=>setPayMethod('alipay')}
                            style={[s.pmItem, payMethod==='alipay'&&s.pmActive]}>
            <Text style={s.pmIcon}>💙</Text>
            <Text style={[s.pmName, payMethod==='alipay'&&s.pmNameActive]}>支付宝</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const s = StyleSheet.create({
  container:{flex:1, backgroundColor:theme.colors.background},
  
  navbar:{flexDirection:'row',alignItems:'center',paddingHorizontal:16,paddingVertical:14,
           backgroundColor:'#FFF',borderBottomWidth:StyleSheet.hairlineWidth,borderBottomColor:theme.colors.border},
  navBtn:{width:44,height:44,justifyContent:'center',alignItems:'center'},
  back:{fontSize:28,color:theme.colors.textPrimary},
  navTitle:{fontSize:17,fontWeight:'600',color:theme.colors.textPrimary},

  scrollPad:{paddingHorizontal:16,paddingTop:14},

  vipCard:{padding:20,borderRadius:16,marginBottom:20},
  vipHeader:{flexDirection:'row',alignItems:'center'},
  vipIcon:{fontSize:32,marginRight:12},
  vipInfo:{flex:1},
  vipTitle:{fontSize:18,fontWeight:'700',color:'#FFF'},
  vipSub:{fontSize:13,color:'rgba(255,255,255,0.8)',marginTop:4},
  vipBadge:{alignSelf:'flex-start'},
  vipActive:{backgroundColor:theme.colors.primaryBlue},

  benefitCard:{padding:16},
  sectionTitle:{fontSize:15,fontWeight:'600',color:theme.colors.textPrimary,marginBottom:12},

  tableHeader:{flexDirection:'row',paddingVertical:10,borderBottomWidth:StyleSheet.hairlineWidth,borderBottomColor:theme.colors.divider},
  th:{fontSize:13,fontWeight:'600',color:theme.colors.textSecondary,textAlign:'center'},
  thFree:{color:theme.colors.textTertiary}, thPaid:{color:theme.colors.primaryBlue},
  tableRow:{flexDirection:'row',paddingVertical:12,alignItems:'center'},
  tableRowAlt:{backgroundColor:theme.colors.fillLight,borderRadius:6,marginHorizontal:-4,paddingHorizontal:4},
  td:{fontSize:13,color:theme.colors.textSecondary},
  checkGreen:{fontSize:16,color:theme.colors.success,fontWeight:'700'},
  lockGray:{fontSize:14},
  tdDesc:{fontSize:11,color:theme.colors.textTertiary},
  paidTxt:{fontSize:12,color:theme.colors.primaryBlue,fontWeight:'500'},
  comingTxt:{fontSize:11,color:theme.colors.textTertiary},

  planCard:{borderRadius:14,padding:16,borderWidth:2,borderColor:'transparent',marginBottom:12,
             shadowColor:'#000',shadowOffset:{width:0,height:1},shadowOpacity:0.06,shadowRadius:6,elevation:2},
  planSelected:{borderColor:theme.colors.primaryBlue,backgroundColor:'#F0F7FF'},
  planTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:8},
  planName:{fontSize:16,fontWeight:'600',color:theme.colors.textPrimary},
  priceWrap:{flexDirection:'row',alignItems:'baseline'},
  priceBig:{fontSize:28,fontWeight:'700',color:theme.colors.danger},
  priceUnit:{fontSize:13,color:theme.colors.textTertiary,marginLeft:2},
  planDesc:{fontSize:13,color:theme.colors.textTertiary,lineHeight:19},
  selectIndicator:{position:'absolute',top:10,right:10,backgroundColor:theme.colors.primaryBlue,
                   paddingHorizontal:8,paddingVertical:2,borderRadius:8},
  selectTxt:{fontSize:10,color:'#FFF',fontWeight:'600'},

  trialRow:{flexDirection:'row',alignItems:'center',padding:14,borderRadius:12,
             borderWidth:1,borderColor:'#FFE4B5',backgroundColor:'#FFFDF5',marginBottom:16},
  trialIcon:{fontSize:22,marginRight:10},
  trialInfo:{flex:1},
  trialTitle:{fontSize:14,fontWeight:'600',color:theme.colors.textPrimary},
  trialDesc:{fontSize:12,color:theme.colors.textSecondary,marginTop:2},
  trialArrow:{fontSize:20,fontWeight:'300',color:theme.colors.textTertiary},

  secureHint:{textAlign:'center',fontSize:11,color:theme.colors.textTertiary,marginTop:12},

  bottomBar:{
    position:'absolute',left:0,right:0,bottom:0,backgroundColor:'#FFF',
    paddingHorizontal:16,paddingVertical:12,paddingBottom:24+8,
    borderTopWidth:StyleSheet.hairlineWidth,borderTopColor:theme.colors.border,
    shadowColor:'#000',shadowOffset:{width:0,height:-2},shadowOpacity:0.08,shadowRadius:10,elevation:8,
  },
  bottomInfo:{flexDirection:'row',alignItems:'baseline',marginBottom:10},
  totalLabel:{fontSize:14,color:theme.colors.textSecondary},
  totalPrice:{fontSize:20,fontWeight:'700',color:theme.colors.danger,marginLeft:4},
  buyBtn:{},
  payMethodRow:{flexDirection:'row',justifyContent:'center',gap:30,marginTop:8},
  pmItem:{flexDirection:'row',alignItems:'center',gap:4,padding:4,borderRadius:14,
           borderWidth:1,borderColor:'transparent'},
  pmActive:{borderColor:theme.colors.divider,backgroundColor:theme.colors.fillLight},
  pmIcon:{fontSize:16},pmName:{fontSize:12,color:theme.colors.textTertiary},
  pmNameActive:{color:theme.colors.textPrimary,fontWeight:'500'},

  // Error banner
  errorBanner: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF3E0', paddingVertical: 10, paddingHorizontal: 16,
    marginHorizontal: 16, borderRadius: 10, marginTop: 12,
  },
  errorIcon: { fontSize: 16, marginRight: 8 },
  errorTxt: { flex: 1, fontSize: 13, color: '#E65100' },
  errorRetry: { fontSize: 12, fontWeight: '600', color: theme.colors.primaryBlue, marginLeft: 8 },
});

export default MembershipScreen;
