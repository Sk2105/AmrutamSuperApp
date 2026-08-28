import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '@/components/design-system/Text';
import { Button } from '@/components/design-system/Button';
import { spacing } from '@/components/design-system/theme';
import type { ApiError } from '@/types';

interface ErrorStateProps {
  error: ApiError;
  onRetry: () => void;
}

export function ErrorState({ error, onRetry }: ErrorStateProps) {
  return (
    <View style={styles.container}>
      <Text variant="h3" style={styles.title}>
        Something went wrong
      </Text>
      <Text variant="body" color="muted" style={styles.message}>
        {error.message}
      </Text>
      <Button label="Try again" onPress={onRetry} variant="secondary" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', padding: spacing.lg, gap: spacing.sm },
  title: { textAlign: 'center' },
  message: { textAlign: 'center', marginBottom: spacing.sm },
});
