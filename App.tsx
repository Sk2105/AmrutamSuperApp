import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from '@/components/ThemeProvider';
import { ToastHost } from '@/components/Toast';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { RootNavigator } from '@/navigation/RootNavigator';
import { useAppStore } from '@/store/appStore';
import { useShopStore } from '@/store/shopStore';
import { useConsultationStore } from '@/store/consultationStore';
import { startAutoSync, stopAutoSync } from '@/offline/sync';
import { logger } from '@/utils/logger';

export default function App() {
  return (
    <GestureHandlerRootView style={styles.flex}>
      <SafeAreaProvider>
        <ThemeProvider>
          <ErrorBoundary boundaryName="App">
            <AppBody />
          </ErrorBoundary>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function AppBody() {
  const { colors } = useTheme();
  const [ready, setReady] = useState(false);
  const hydrateTheme = useAppStore(s => s.hydrateTheme);
  const hydrateShop = useShopStore(s => s.hydrate);
  const hydrateConsultation = useConsultationStore(s => s.hydrate);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        await Promise.all([
          hydrateTheme(),
          hydrateShop(),
          hydrateConsultation(),
        ]);
      } catch (err) {
        logger.error('Bootstrap hydration failed', { err: String(err) });
      } finally {
        if (!cancelled) setReady(true);
      }
    }

    void bootstrap();
    startAutoSync();

    return () => {
      cancelled = true;
      stopAutoSync();
    };
  }, []);

  if (!ready) {
    return (
      <View
        style={[
          styles.flex,
          styles.centered,
          { backgroundColor: colors.background },
        ]}
      >
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      <RootNavigator />
      <ToastHost />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centered: { alignItems: 'center', justifyContent: 'center' },
});
