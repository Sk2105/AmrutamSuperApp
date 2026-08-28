import React from 'react';
import {
  NavigationContainer,
  DarkTheme,
  DefaultTheme,
} from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ConsultationStackNavigator } from '@/navigation/ConsultationStack';
import { ShopStackNavigator } from '@/navigation/ShopStack';
import { HealthRecordsStackNavigator } from '@/navigation/HealthRecordsStack';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { useTheme } from '@/components/ThemeProvider';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

export type RootTabParamList = {
  ConsultationTab: undefined;
  ShopTab: undefined;
  HealthRecordsTab: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

// Each tab is wrapped in its own ErrorBoundary — a crash in the Shop tab's
// render tree shows a recoverable error screen inside that tab only; the
// Consultation and Health Records tabs stay fully usable.
function withBoundary(name: string, Component: React.ComponentType) {
  return function Wrapped() {
    return (
      <ErrorBoundary boundaryName={name}>
        <Component />
      </ErrorBoundary>
    );
  };
}

export function RootNavigator() {
  const { colors, isDark } = useTheme();

  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      primary: colors.primary,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
          },
        }}
      >
        <Tab.Screen
          name="ConsultationTab"
          component={withBoundary('Consultations', ConsultationStackNavigator)}
          options={{
            title: 'Consult',
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons
                name="stethoscope"
                color={color}
                size={size}
              />
            ),
          }}
        />
        <Tab.Screen
          name="ShopTab"
          component={withBoundary('Shop', ShopStackNavigator)}
          options={{
            title: 'Shop',
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons name="cart" color={color} size={size} />
            ),
          }}
        />
        <Tab.Screen
          name="HealthRecordsTab"
          component={withBoundary(
            'Health Records',
            HealthRecordsStackNavigator,
          )}
          options={{
            title: 'Records',
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons
                name="file-document"
                color={color}
                size={size}
              />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
