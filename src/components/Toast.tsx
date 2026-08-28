import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '@/components/design-system/Text';
import { useTheme } from '@/components/ThemeProvider';
import { useAppStore, type ToastVariant } from '@/store/appStore';
import { radius, spacing } from '@/components/design-system/theme';

export function ToastHost() {
  const toasts = useAppStore(s => s.toasts);
  const dismiss = useAppStore(s => s.dismissToast);
  const { colors } = useTheme();

  if (toasts.length === 0) return null;

  const variantColor = (variant: ToastVariant) =>
    variant === 'error'
      ? colors.error
      : variant === 'success'
      ? colors.success
      : colors.primary;

  return (
    <SafeAreaView pointerEvents="box-none" style={styles.host}>
      {toasts.map(toast => (
        <Pressable
          key={toast.id}
          onPress={() => dismiss(toast.id)}
          accessibilityRole="alert"
          accessibilityLabel={toast.text}
          style={[
            styles.toast,
            {
              backgroundColor: colors.surface,
              borderLeftColor: variantColor(toast.variant),
            },
          ]}
        >
          <Text variant="body">{toast.text}</Text>
        </Pressable>
      ))}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  toast: {
    borderRadius: radius.md,
    borderLeftWidth: 4,
    padding: spacing.md,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
});
