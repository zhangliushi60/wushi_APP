/**
 * Tag 标签组件
 * 变体: default / hit / partial / miss / knowledge
 * 用于知识点标签、答题状态标记、领域标识等场景
 */
import React from 'react';
import { View, Text, StyleSheet, StyleProp, TextStyle } from 'react-native';
import { Colors, Typography, BorderRadius, Spacing } from '../constants/theme';

type TagVariant = 'default' | 'hit' | 'partial' | 'miss' | 'knowledge' | 'difficulty';

interface TagProps {
  label: string;
  variant?: TagVariant;
  size?: 'sm' | 'md';
  color?: string; // 自定义颜色（用于知识领域等场景）
  style?: StyleProp<TextStyle>;
}

const VARIANT_CONFIG: Record<TagVariant, { bg: string; text: string; border?: string }> = {
  default: { bg: '#F5F5F5', text: Colors.text.secondary },
  hit: { bg: '#E8F5E9', text: Colors.functional.success, border: '#A5D6A7' },       // 命中-绿
  partial: { bg: '#FFF8E1', text: Colors.functional.warning, border: '#FFE082' },   // 部分命中-黄
  miss: { bg: '#FFEBEE', text: Colors.functional.error, border: '#EF9A9A' },       // 遗漏-红
  knowledge: { bg: '#E3F2FD', text: Colors.primary.blue },                         // 知识点-蓝
  difficulty: { bg: '#F3E5F5', text: '#9C27B0' },                                 // 难度-紫
};

export function Tag({ label, variant = 'default', size = 'sm', color, style }: TagProps) {
  let bg: string, textColor: string, borderColor: string | undefined;

  if (color) {
    // 自定义颜色模式：浅底+深字
    bg = `${color}15`; // 透明度约8%
    textColor = color;
  } else {
    const config = VARIANT_CONFIG[variant];
    bg = config.bg;
    textColor = config.text;
    borderColor = config.border;
  }

  return (
    <View
      style={[
        styles.tag,
        {
          backgroundColor: bg,
          borderColor: borderColor || 'transparent',
          borderWidth: borderColor ? 1 : 0,
          borderRadius: BorderRadius.xs,
          paddingHorizontal: size === 'sm' ? Spacing.sm : Spacing.md,
          paddingVertical: size === 'sm' ? 2 : 4,
        },
      ]}
    >
      <Text
        style={[
          styles.label,
          {
            color: textColor,
            fontSize: size === 'sm' ? Typography.fontSize.xs : Typography.fontSize.sm,
          },
          style as any,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}

/** 快捷创建知识领域Tag的辅助函数 */
export function KnowledgeAreaTag({ label, ...rest }: Omit<TagProps, 'variant'>) {
  return <Tag label={label} variant="knowledge" {...rest} />;
}

/** 快捷创建难度Tag */
export function DifficultyTag({ level, ...rest }: { level: number } & Omit<TagProps, 'label' | 'variant'>) {
  const stars = '★'.repeat(level) + '☆'.repeat(5 - level);
  return <Tag label={stars} variant="difficulty" {...rest} />;
}

const styles = StyleSheet.create({
  tag: {
    alignSelf: 'flex-start',
    overflow: 'hidden',
  },
  label: {
    fontWeight: Typography.fontWeight.regular as any,
  },
});
