import React from 'react';
import { TextInput, View, StyleSheet, type TextInputProps } from 'react-native';
import { useTheme } from '@/components/ThemeProvider';
import { radius, spacing } from '@/components/design-system/theme';

interface InputProps extends TextInputProps {
  accessibilityLabel: string;
}

export function Input({ style, accessibilityLabel, ...rest }: InputProps) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.wrapper,
        { borderColor: colors.border, backgroundColor: colors.surface },
      ]}
    >
      <TextInput
        accessibilityLabel={accessibilityLabel}
        placeholderTextColor={colors.textMuted}
        style={[styles.input, { color: colors.text }, style as object]}
        {...rest}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  input: {
    minHeight: 48,
    fontSize: 15,
  },
});
