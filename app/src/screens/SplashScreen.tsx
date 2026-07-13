/**
 * SplashScreen 启动页
 * 显示Logo + 品牌动画，执行初始化检查（Token有效性），然后跳转登录或首页
 */
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/navigationTypes';
import { Colors, Typography, Spacing } from '../constants/theme';
import { useAuthStore } from '../stores/authStore';
import { usePlanStore } from '../stores/planStore';
import { userService } from '../services/userService';

type NavigationProp = StackNavigationProp<RootStackParamList>;

export function SplashScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [isReady, setIsReady] = useState(false);
  const initializeAuth = useAuthStore((state) => state.initializeAuth);
  const checkOnboarding = usePlanStore((state) => state.checkOnboarding);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        // 1. 从本地存储恢复认证状态
        await initializeAuth();

        const latestUser = useAuthStore.getState().user;

        // 2. 若有本地用户信息，验证Token有效性（并行，最多5秒）
        const validatePromise = latestUser
          ? userService.getProfile().then(() => true).catch(() => false)
          : Promise.resolve(false);

        // 3. 品牌展示最小时间 + Token校验并行进行
        const [, tokenValid] = await Promise.all([
          new Promise(r => setTimeout(r, 1200)), // 品牌展示最小时间
          validatePromise,
        ]);

        if (cancelled) return;

        // 4. 检查最新用户状态
        const freshUser = useAuthStore.getState().user;

        if (freshUser && tokenValid) {
          // Token有效：进入主流程
          const onboardingCompleted = await checkOnboarding();
          if (cancelled) return;
          navigation.reset({
            index: 0,
            routes: [{ name: onboardingCompleted ? 'MainTabs' as any : 'Onboarding' as any }],
          });
        } else if (freshUser && !tokenValid) {
          // Token过期：清除本地状态后跳登录
          console.warn('[Splash] Token已过期，需要重新登录');
          useAuthStore.getState().setUser(null);
          navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
        } else {
          navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
        }
      } catch (error) {
        if (cancelled) return;
        console.warn('[Splash] 初始化失败:', (error as any)?.message || String(error));
        navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
      } finally {
        if (!cancelled) setIsReady(true);
      }
    }

    init();
    return () => { cancelled = true; };
  }, []);

  return (
    <View style={styles.container}>
      {/* Logo / Brand Area */}
      <View style={styles.brandArea}>
        <View style={styles.logoContainer}>
          <Text style={styles.logoIcon}>🎯</Text>
        </View>
        <Text style={styles.brandName}>无师</Text>
        <Text style={styles.brandSlogan}>软考AI私教</Text>
      </View>

      {/* 底部信息 */}
      <View style={styles.footer}>
        <Text style={styles.version}>v0.1.0 (MVP)</Text>
        {!isReady && (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color={Colors.primary.blue} />
            <Text style={styles.loadingText}>正在准备...</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.page,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandArea: {
    alignItems: 'center',
  },
  logoContainer: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.primary.blue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    shadowColor: Colors.primary.blue,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  logoIcon: {
    fontSize: 40,
  },
  brandName: {
    fontSize: Typography.fontSize.xxxl,
    fontWeight: 'bold',
    color: Colors.text.primary,
    letterSpacing: 4,
  },
  brandSlogan: {
    marginTop: Spacing.sm,
    fontSize: Typography.fontSize.md,
    color: Colors.text.tertiary,
    letterSpacing: 2,
  },
  footer: {
    position: 'absolute',
    bottom: Spacing.xxxxl,
    alignItems: 'center',
  },
  version: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.quaternary,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  loadingText: {
    marginLeft: Spacing.sm,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
  },
});
