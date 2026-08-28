import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '@/components/design-system/Text';
import { Button } from '@/components/design-system/Button';
import { spacing } from '@/components/design-system/theme';
import { logger } from '@/utils/logger';

interface Props {
  children: React.ReactNode;
  boundaryName?: string;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    logger.error('Render error caught by boundary', {
      boundary: this.props.boundaryName,
      message: error.message,
      componentStack: info.componentStack,
    });
  }

  reset = () => this.setState({ error: null });

  render() {
    if (this.state.error) {
      return (
        <View style={styles.container}>
          <Text variant="h2" style={styles.title}>
            {this.props.boundaryName
              ? `${this.props.boundaryName} hit a snag`
              : 'Something went wrong'}
          </Text>
          <Text variant="body" color="muted" style={styles.message}>
            This part of the app crashed unexpectedly. You can try again, or
            head back and continue using the rest of the app.
          </Text>
          <Button label="Try again" onPress={this.reset} />
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
  },
  title: { textAlign: 'center' },
  message: { textAlign: 'center', marginBottom: spacing.sm },
});
