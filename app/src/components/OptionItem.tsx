/**
 * OptionItem 选项卡组件
 * 用于刷题页ABCD选项展示
 * 状态变体: default / selected / correct / wrong
 */
import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { Colors, Typography, BorderRadius, Spacing } from '../constants/theme';

type OptionState = 'default' | 'selected' | 'correct' | 'wrong';

interface OptionItemProps {
  letter: 'A' | 'B' | 'C' | 'D';
  content: string;
  state?: OptionState;
  disabled?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

const STATE_CONFIG: Record<OptionState, {
  bg: string;
  letterBg: string;
  letterColor: string;
  textColor: string;
  borderColor: string;
}> = {
  default: {
    bg: '#FFFFFF',
    letterBg: '#F5F5F5',
    letterColor: Colors.text.secondary,
    textColor: Colors.text.primary,
    borderColor: Colors.border.default,
  },
  selected: {
    bg: '#EBF3FF',
    letterBg: Colors.primary.blue,
    letterColor: '#FFFFFF',
    textColor: Colors.primary.blue,
    borderColor: Colors.primary.blue,
  },
  correct: {
    bg: '#E8F5E9',
    letterBg: Colors.functional.success,
    letterColor: '#FFFFFF',
    textColor: Colors.functional.success,
    borderColor: Colors.functional.success,
  },
  wrong: {
    bg: '#FFEBEE',
    letterBg: Colors.functional.error,
    letterColor: '#FFFFFF',
    textColor: Colors.functional.error,
    borderColor: Colors.functional.error,
  },
};

export function OptionItem({
  letter,
  content,
  state = 'default',
  disabled = false,
  onPress,
  style,
}: OptionItemProps) {
  const cfg = STATE_CONFIG[state];

  return (
    <TouchableOpacity
      activeOpacity={disabled ? 1 : 0.7}
      onPress={disabled ? undefined : onPress}
      style={[
        styles.container,
        {
          backgroundColor: cfg.bg,
          borderColor: cfg.borderColor,
          borderWidth: state === 'default' ? 1 : 1.5,
          opacity: disabled && state === 'default' ? 0.5 : 1,
        },
        style,
      ]}
      disabled={disabled}
    >
      {/* 字母圆圈 */}
      <View
        style={[
          styles.letterCircle,
          { backgroundColor: cfg.letterBg, borderColor: cfg.borderColor },
        ]}
      >
        <Text style={[styles.letter, { color: cfg.letterColor }]}>
          {letter}
        </Text>
      </View>

      {/* 选项文本 */}
      <Text
        style={[styles.content, { color: cfg.textColor }]}
        numberOfLines={3}
        ellipsizeMode="tail"
      >
        {content}
      </Text>

      {/* 正确/错误图标 */}
      {(state === 'correct' || state === 'wrong') && (
        <Text style={styles.icon}>{state === 'correct' ? '✓' : '✗'}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginVertical: Spacing.xs,
  },
  letterCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    marginRight: Spacing.md,
  },
  letter: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold as any,
  },
  content: {
    flex: 1,
    fontSize: Typography.fontSize.md,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.md,
  },
  icon: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: Spacing.sm,
  },
});
