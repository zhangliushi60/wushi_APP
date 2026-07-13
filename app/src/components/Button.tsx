/**
 * Button 按钮组件
 * 变体: primary / outline / ghost / sm / block
 */
import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { Colors, Typography, BorderRadius, Spacing } from '../constants/theme';

type ButtonVariant = 'primary' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  block?: boolean; // 是否撑满宽度
  color?: string; // 自定义背景色（覆盖默认）
  icon?: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
}

const VARIANT_STYLES: Record<ButtonVariant, { bg: string; text: string; border: string }> = {
  primary: { bg: Colors.primary.blue, text: '#FFFFFF', border: Colors.primary.blue },
  outline: { bg: 'transparent', text: Colors.primary.blue, border: Colors.primary.blue },
  ghost: { bg: 'transparent', text: Colors.primary.blue, border: 'transparent' },
};

const SIZE_STYLES: Record<ButtonSize, { paddingH: number; paddingV: number; fontSize: number }> = {
  sm: { paddingH: Spacing.lg, paddingV: Spacing.xs, fontSize: Typography.fontSize.sm },
  md: { paddingH: Spacing.xxl, paddingV: Spacing.sm, fontSize: Typography.fontSize.md },
  lg: { paddingH: Spacing.xxxl, paddingV: Spacing.md, fontSize: Typography.fontSize.lg },
};

export function Button({
  title,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  block = false,
  color,
  icon,
  onPress,
  style,
}: ButtonProps) {
  const variantStyle = VARIANT_STYLES[variant];
  const sizeStyle = SIZE_STYLES[size];
  const bgColor = color || (disabled ? Colors.text.quaternary : variantStyle.bg);

  return (
    <TouchableOpacity
      activeOpacity={disabled || loading ? 1 : 0.7}
      onPress={disabled || loading ? undefined : onPress}
      style={[
        styles.container,
        {
          backgroundColor: bgColor,
          borderColor: variant === 'outline' ? variantStyle.border : bgColor,
          paddingHorizontal: sizeStyle.paddingH,
          paddingVertical: sizeStyle.paddingV,
        },
        variant !== 'ghost' && { borderWidth: 1 },
        block && { width: '100%' },
        { borderRadius: BorderRadius.sm, opacity: disabled ? 0.5 : 1 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variantStyle.text} />
      ) : (
        <>
          {icon}
          <Text
            style={[
              styles.text,
              {
                color: variant === 'primary' ? '#FFFFFF' : (disabled ? Colors.text.quaternary : variantStyle.text),
                fontSize: sizeStyle.fontSize,
              },
              icon ? { marginLeft: Spacing.sm } : undefined,
            ]}
          >
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: Typography.fontWeight.semibold as any,
    textAlign: 'center',
  },
});
