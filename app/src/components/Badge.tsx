/**
 * Badge 徽章组件
 * 变体: vip / trial / ai / default / count
 * 用于会员标识、AI标签、数量角标等场景
 */
import React from 'react';
import { View, Text, StyleSheet, StyleProp, TextStyle } from 'react-native';
import { Colors, Typography, BorderRadius, Spacing } from '../constants/theme';

type BadgeVariant = 'vip' | 'trial' | 'ai' | 'default' | 'count' | 'success' | 'warning' | 'primary' | 'danger';

interface BadgeProps {
  label?: string;
  text?: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md' | 'small' | 'tiny' | 'medium';
  style?: StyleProp<TextStyle>;
}

const VARIANT_CONFIG: Record<BadgeVariant, { bg: string; text: string }> = {
  vip: { bg: '#FFF3E0', text: '#F59E0B' },     // 金色系
  trial: { bg: '#E3F2FD', text: '#1976D2' },       // 蓝色系
  ai: { bg: '#F3E5F5', text: '#9C27B0' },         // 紫色系(AI)
  default: { bg: '#F5F5F5', text: Colors.text.tertiary },
  count: { bg: Colors.functional.error, text: '#FFFFFF' }, // 红底白字(数量)
  success: { bg: '#E8F5E9', text: Colors.functional.success },
  warning: { bg: '#FFF8E1', text: Colors.functional.warning },
  primary: { bg: '#E3F2FD', text: Colors.primary.blue },        // 蓝色主色调
  danger: { bg: '#FFEBEE', text: Colors.functional.error },     // 红色危险/错误
};

export function Badge({ label, text, variant = 'default', size = 'sm', style }: BadgeProps) {
  const displayText = text || label || '';
  const config = VARIANT_CONFIG[variant];
  const isCountBadge = variant === 'count';
  const actualSize: 'sm' | 'md' = (size === 'tiny' || size === 'small') ? 'sm' : (size === 'medium') ? 'md' : size as 'sm' | 'md';

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: config.bg },
        actualSize === 'sm' ? styles.sizeSm : styles.sizeMd,
        isCountBadge && { minWidth: 18, height: 18, paddingHorizontal: 4 },
      ]}
    >
      <Text
        style={[
          styles.label,
          {
            color: config.text,
            fontSize: isCountBadge ? 10 : actualSize === 'sm' ? Typography.fontSize.xs : Typography.fontSize.sm,
            lineHeight: isCountBadge ? 12 : undefined,
          },
          style as any,
        ]}
        numberOfLines={1}
      >
        {displayText}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  sizeSm: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  sizeMd: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  label: {
    fontWeight: Typography.fontWeight.medium as any,
  },
});
