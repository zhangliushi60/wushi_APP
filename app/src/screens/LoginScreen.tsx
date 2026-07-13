/**
 * LoginScreen 登录页
 * 手机号 + 验证码登录（唯一登录方式）
 */
import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView, Alert,
  ActivityIndicator, Linking, StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/navigationTypes';
import { Colors, Typography, Spacing, BorderRadius } from '../constants/theme';
import { Button } from '../components/Button';
import { isValidPhone, getPhoneError, getSmsCodeError, isValidSmsCode } from '../utils/validators';
import { authService } from '../services/authService';
import { useAuthStore } from '../stores/authStore';

type NavigationProp = StackNavigationProp<RootStackParamList>;

const COUNTDOWN_SECONDS = 60; // 验证码倒计时秒数

export function LoginScreen() {
  const navigation = useNavigation<NavigationProp>();

  // 表单状态
  const [phone, setPhone] = useState('');
  const [smsCode, setSmsCode] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(true); // 默认勾选

  // UI状态
  const [sendingCode, setSendingCode] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const countdownTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const setUser = useAuthStore((s) => s.setUser);

  // 清理倒计时定时器
  useEffect(() => () => {
    if (countdownTimer.current) clearInterval(countdownTimer.current);
  }, []);

  /** 发送验证码 */
  const handleSendCode = useCallback(async () => {
    const phoneErr = getPhoneError(phone);
    if (phoneErr) {
      Alert.alert('提示', phoneErr);
      return;
    }

    setSendingCode(true);
    try {
      await authService.sendVerificationCode(phone);
      
      // 启动倒计时
      setCountdown(COUNTDOWN_SECONDS);
      countdownTimer.current = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            if (countdownTimer.current) clearInterval(countdownTimer.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (error: any) {
      Alert.alert('发送失败', error.message || '验证码发送失败，请稍后重试');
    } finally {
      setSendingCode(false);
    }
  }, [phone]);

  /** 执行登录 */
  const handleLogin = useCallback(async () => {
    // 表单校验
    const phoneErr = getPhoneError(phone);
    const codeErr = getSmsCodeError(smsCode);
    
    if (phoneErr || codeErr) {
      Alert.alert('提示', (phoneErr || codeErr)!);
      return;
    }

    if (!agreedToTerms) {
      Alert.alert('提示', '请先阅读并同意用户协议和隐私政策');
      return;
    }

    setLoggingIn(true);
    try {
      const loginRes = await authService.login({ phone, smsCode });
      setUser(loginRes.user);
      
      // 跳转首页
      navigation.reset({
        index: 0,
        routes: [{ name: 'MainTabs' as any }],
      });
    } catch (error: any) {
      const msg = error?.message || error?.data?.message || '登录失败，请重试';
      Alert.alert('登录失败', msg);
    } finally {
      setLoggingIn(false);
    }
  }, [phone, smsCode, agreedToTerms]);

  /** 打开协议链接 */
  const openLink = async (url: string) => {
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) {
      await Linking.openURL(url);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* 可滚动内容区 */}
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* 顶部标题 */}
        <View style={styles.headerArea}>
          <Text style={styles.title}>欢迎回来</Text>
          <Text style={styles.subtitle}>手机号快捷登录</Text>
        </View>

        {/* 手机号输入 */}
        <View style={styles.inputWrapper}>
          <Text style={styles.inputLabel}>手机号</Text>
          <TextInput
            style={styles.input}
            placeholder="请输入11位手机号"
            placeholderTextColor={Colors.text.quaternary}
            keyboardType="number-pad"
            maxLength={11}
            value={phone}
            onChangeText={setPhone}
            editable={!loggingIn}
            clearButtonMode="while-editing"
          />
        </View>

        {/* 验证码输入 */}
        <View style={styles.inputWrapper}>
          <Text style={styles.inputLabel}>验证码</Text>
          <View style={styles.codeInputRow}>
            <TextInput
              style={[styles.input, styles.codeInput]}
              placeholder="请输入6位验证码"
              placeholderTextColor={Colors.text.quaternary}
              keyboardType="number-pad"
              maxLength={6}
              value={smsCode}
              onChangeText={setSmsCode}
              editable={!loggingIn}
            />
            <TouchableOpacity
              style={[
                styles.sendCodeBtn,
                countdown > 0 && styles.sendCodeBtnDisabled,
              ]}
              onPress={handleSendCode}
              disabled={countdown > 0 || sendingCode}
              activeOpacity={0.7}
            >
              {sendingCode ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text
                  style={[
                    styles.sendCodeText,
                    countdown > 0 && styles.sendCodeTextDisabled,
                  ]}
                >
                  {countdown > 0 ? `${countdown}s后重新发送` : '获取验证码'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* 协议勾选 */}
        <TouchableOpacity
          style={styles.termsRow}
          onPress={() => setAgreedToTerms(!agreedToTerms)}
          activeOpacity={0.7}
        >
          <View style={[styles.checkbox, agreedToTerms && styles.checkboxChecked]}>
            {agreedToTerms && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={styles.termsText}>
            我已阅读并同意{' '}
            <Text
              style={styles.link}
              onPress={() => openLink('https://www.wushi-app.com/terms')}
            >
              《用户协议》
            </Text>{' '}
            和{' '}
            <Text
              style={styles.link}
              onPress={() => openLink('https://www.wushi-app.com/privacy')}
            >
              《隐私政策》
            </Text>
          </Text>
        </TouchableOpacity>

        {/* 登录按钮 */}
        <View style={styles.buttonArea}>
          <Button
            title={loggingIn ? '正在登录...' : '登 录'}
            variant="primary"
            size="lg"
            block
            disabled={!phone || !smsCode || loggingIn}
            onPress={handleLogin}
          />
        </View>

        {/* 底部说明 */}
        <Text style={styles.footerNote}>
          未注册的手机号将自动创建账号
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.page,
  },
  scrollContent: {
    padding: Spacing.xxl,
    paddingTop: Spacing.xxxxl,
    flexGrow: 1,
  },
  headerArea: {
    marginBottom: Spacing.xxxxl,
  },
  title: {
    fontSize: Typography.fontSize.xxxl,
    fontWeight: 'bold',
    color: Colors.text.primary,
    letterSpacing: 1,
  },
  subtitle: {
    marginTop: Spacing.sm,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.tertiary,
  },
  inputWrapper: {
    marginBottom: Spacing.xl,
  },
  inputLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    fontWeight: '500',
    marginBottom: Spacing.sm,
  },
  input: {
    backgroundColor: Colors.background.card,
    borderWidth: 1,
    borderColor: Colors.border.default,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md + 2,
    fontSize: Typography.fontSize.md,
    color: Colors.text.primary,
  },
  codeInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  codeInput: {
    flex: 1,
    marginRight: Spacing.md,
  },
  sendCodeBtn: {
    backgroundColor: Colors.primary.blue,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md + 2,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 120,
  },
  sendCodeBtnDisabled: {
    backgroundColor: '#E8E8E8',
  },
  sendCodeText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.sm,
    fontWeight: '500',
  },
  sendCodeTextDisabled: {
    color: Colors.text.quaternary,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: Spacing.sm,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: Colors.border.default,
    marginRight: Spacing.sm,
    marginTop: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: Colors.primary.blue,
    borderColor: Colors.primary.blue,
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  termsText: {
    flex: 1,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.xs,
  },
  link: {
    color: Colors.primary.blue,
  },
  buttonArea: {
    marginTop: Spacing.xl,
  },
  footerNote: {
    textAlign: 'center',
    color: Colors.text.quaternary,
    fontSize: Typography.fontSize.xs,
    marginTop: Spacing.lg,
  },
});
