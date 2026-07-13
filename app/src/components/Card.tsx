/**
 * Card 卡片容器组件
 * 变体: default / with-border / shadow
 */
import React from 'react';
import { View, TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { Colors, BorderRadius, Shadows, Spacing } from '../constants/theme';

type CardVariant = 'default' | 'with-border' | 'shadow';

interface CardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  padding?: number;
  borderRadius?: number;
  style?: ViewStyle;

  /** 点击回调（有onPress时卡片可点击） */
  onPress?: () => void;
  /** 禁用状态 */
  disabled?: boolean;
}

export function Card({
  children,
  variant = 'default',
  padding,
  borderRadius,
  style,
  onPress,
  disabled = false,
}: CardProps) {
  const isClickable = !!onPress;

  const getContainerStyles = (): ViewStyle[] => {
    const base: ViewStyle[] = [
      styles.card,
      {
        backgroundColor: Colors.background.card,
        borderRadius: borderRadius || BorderRadius.md,
        padding: padding ?? Spacing.lg,
      },
    ];

    switch (variant) {
      case 'with-border':
        base.push({ borderWidth: 1, borderColor: Colors.border.light });
        break;
      case 'shadow':
        base.push(Shadows.sm as ViewStyle);
        break;
      default:
        break;
    }

    if (isClickable) {
      base.push({ opacity: disabled ? 0.5 : 1 });
    }

    if (style) base.push(style);
    return base;
  };

  if (isClickable) {
    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={disabled ? undefined : onPress}
        disabled={disabled}
        style={getContainerStyles()}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={getContainerStyles()}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
  },
});
