import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '@/components/design-system/Text';
import { spacing } from '@/components/design-system/theme';

interface EmptyStateProps {
  title: string;
  description?: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <View style={styles.container} accessibilityRole="text">
      <Text variant="h3" style={styles.title}>
        {title}
      </Text>
      {description ? (
        <Text variant="body" color="muted" style={styles.description}>
          {description}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  title: { textAlign: 'center', marginBottom: spacing.xs },
  description: { textAlign: 'center' },
});
