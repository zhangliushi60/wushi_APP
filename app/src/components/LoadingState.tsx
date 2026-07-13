/**
 * LoadingState 加载态组件集合
 * 包含: 骨架屏 / 菊花加载 / 空状态插画 / AI等待进度态
 */
import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet, Dimensions } from 'react-native';
import { Colors, Typography, Spacing } from '../constants/theme';
import { ProgressBar } from './ProgressBar';

// ============================================
// 1. 骨架屏加载占位符
// ============================================
interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: object;
}

export function Skeleton({
  width = '100%',
  height = 16,
  borderRadius = 4,
  style,
}: SkeletonProps) {
  return (
    <View
      style={[
        skeletonStyles.skeleton,
        { width, height, borderRadius },
        style,
      ]}
    />
  );
}

const skeletonStyles = StyleSheet.create({
  skeleton: {
    backgroundColor: '#F0F0F0',
  },
});

// ============================================
// 2. 全屏加载菊花
// ============================================
interface LoadingSpinnerProps {
  text?: string;
  fullScreen?: boolean;
  color?: string;
}

export function LoadingSpinner({
  text = '加载中...',
  fullScreen = false,
  color = Colors.primary.blue,
}: LoadingSpinnerProps) {
  return (
    <View
      style={[
        spinnerStyles.container,
        fullScreen && { flex: 1, justifyContent: 'center', alignItems: 'center' },
      ]}
    >
      <ActivityIndicator size="large" color={color} />
      {text && (
        <Text style={[spinnerStyles.text, { color: color }]}>{text}</Text>
      )}
    </View>
  );
}

const spinnerStyles = StyleSheet.create({
  container: {
    padding: Spacing.xxxl,
    alignItems: 'center',
  },
  text: {
    marginTop: Spacing.md,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
  },
});

// ============================================
// 3. 空状态组件
// ============================================
interface EmptyStateProps {
  icon?: string;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon = '📭',
  title = '暂无数据',
  description = '',
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View style={emptyStyles.container}>
      <Text style={emptyStyles.icon}>{icon}</Text>
      <Text style={emptyStyles.title}>{title}</Text>
      {description ? (
        <Text style={emptyStyles.description}>{description}</Text>
      ) : null}
      {actionLabel && onAction ? (
        // @ts-ignore - dynamic require
        <Button title={actionLabel} variant="outline" onPress={onAction} />
      ) : null}
    </View>
  );
}

const emptyStyles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxxxl,
  },
  icon: {
    fontSize: 48,
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold as any,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  description: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    textAlign: 'center',
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.sm,
    maxWidth: Dimensions.get('window').width * 0.7,
  },
});

// ============================================
// 4. AI等待进度态（带教育Tips轮播）
// ============================================
interface AIWaitingProps {
  tips?: string[];
  progress?: number; // 0-100
}

export function AIWaiting({ tips = [], progress }: AIWaitingProps) {
  const displayTip = tips.length > 0 
    ? tips[Math.floor(Date.now() / 3000) % tips.length] 
    : 'AI正在深度分析本题...';

  return (
    <View style={aiWaitStyles.container}>
      <ActivityIndicator size="large" color={Colors.primary.blue} />
      
      {/* 进度条 */}
      {progress != null && (
        <ProgressBar progress={progress} height={4} showLabel={false} style={{ width: '80%', marginTop: Spacing.lg }} />
      )}

      {/* 教育Tips */}
      <View style={aiWaitStyles.tipBox}>
        <Text style={aiWaitStyles.tipIcon}>💡</Text>
        <Text style={aiWaitStyles.tipText}>{displayTip}</Text>
      </View>
    </View>
  );
}

const aiWaitStyles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxxl,
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8E1',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: 8,
    marginTop: Spacing.xl,
    maxWidth: '90%',
  },
  tipIcon: { marginRight: Spacing.sm },
  tipText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    flex: 1,
  },
});

// 动态导入Button避免循环依赖
let ButtonComponent: any;
function Button(props: any) {
  if (!ButtonComponent) {
    ButtonComponent = require('./Button').Button;
  }
  return <ButtonComponent {...props} />;
}

// ============================================
// 5. LoadingState 统一入口组件
// ============================================
interface LoadingStateProps {
  type: 'skeleton' | 'spinner' | 'empty';
  message?: string;
  fullScreen?: boolean;
}

export function LoadingState({ type, message, fullScreen }: LoadingStateProps) {
  switch (type) {
    case 'skeleton':
      return <Skeleton />;
    case 'spinner':
      return <LoadingSpinner text={message || '加载中...'} fullScreen={fullScreen} />;
    case 'empty':
      return <EmptyState description={message} />;
    default:
      return <Skeleton />;
  }
}
