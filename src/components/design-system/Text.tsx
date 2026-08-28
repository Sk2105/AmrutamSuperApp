import React from 'react';
import { Text as RNText, type TextProps as RNTextProps } from 'react-native';
import { useTheme } from '@/components/ThemeProvider';
import { typography } from '@/components/design-system/theme';

interface TextProps extends RNTextProps {
  variant?: keyof typeof typography;
  color?: 'default' | 'muted' | 'primary' | 'error' | 'success';
}

export function Text({
  variant = 'body',
  color = 'default',
  style,
  ...rest
}: TextProps) {
  const { colors } = useTheme();
  const colorMap = {
    default: colors.text,
    muted: colors.textMuted,
    primary: colors.primary,
    error: colors.error,
    success: colors.success,
  };
  return (
    <RNText
      style={[typography[variant], { color: colorMap[color] }, style]}
      allowFontScaling
      {...rest}
    />
  );
}
