/**
 * ProgressBar 进度条组件
 * 变体: default(green) / blue / warn
 * 支持动画过渡 + 标签显示百分比
 */
import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Colors, Typography, Spacing } from '../constants/theme';

type ProgressVariant = 'default' | 'green' | 'blue' | 'warn';

interface ProgressBarProps {
  progress: number; // 0-100 百分比
  variant?: ProgressVariant;
  color?: string; // 自定义颜色（会覆盖 variant 的颜色）
  showLabel?: boolean;
  height?: number;
  animated?: boolean;
  style?: object;
}

const COLOR_MAP: Record<ProgressVariant, string> = {
  default: Colors.text.tertiary, // 默认灰色
  green: Colors.functional.success,
  blue: Colors.primary.blue,
  warn: Colors.functional.warning,
};

export function ProgressBar({
  progress = 0,
  variant = 'green',
  color,
  showLabel = true,
  height = 8,
  animated = true,
  style,
}: ProgressBarProps) {
  const animValue = useRef(new Animated.Value(0)).current;
  const clampedProgress = Math.min(100, Math.max(0, progress));
  const barColor = color || COLOR_MAP[variant];

  useEffect(() => {
    if (animated) {
      Animated.timing(animValue, {
        toValue: clampedProgress,
        duration: 400,
        useNativeDriver: false,
      }).start();
    }
  }, [clampedProgress, animated]);

  return (
    <View style={[styles.container, style]}>
      <View
        style={[
          styles.track,
          { height, borderRadius: height / 2 },
        ]}
      >
        <Animated.View
          style={[
            styles.fill,
            {
              width: animated ? animValue.interpolate({
                inputRange: [0, 100],
                outputRange: ['0%', '100%'],
                extrapolate: 'clamp',
              }) : `${clampedProgress}%`,
              backgroundColor: barColor,
              height,
              borderRadius: height / 2,
            },
          ]}
        />
      </View>
      {showLabel && (
        <Text style={[styles.label, { color: barColor }]}>
          {Math.round(clampedProgress)}%
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  track: {
    flex: 1,
    backgroundColor: '#F0F0F0',
    overflow: 'hidden',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  label: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.medium as any,
    marginLeft: Spacing.sm,
    width: 36,
    textAlign: 'right',
  },
});
