import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TimelineScreen } from '@/modules/health-records/screens/TimelineScreen';
import { RecordDetailScreen } from '@/modules/health-records/screens/RecordDetailScreen';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type HealthRecordsStackParamList = {
  Timeline: undefined;
  RecordDetail: { recordId: string };
};

export type HealthRecordsScreenProps<
  T extends keyof HealthRecordsStackParamList,
> = NativeStackScreenProps<HealthRecordsStackParamList, T>;

const Stack = createNativeStackNavigator<HealthRecordsStackParamList>();

export function HealthRecordsStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShadowVisible: false }}>
      <Stack.Screen
        name="Timeline"
        component={TimelineScreen}
        options={{ title: 'Health Records' }}
      />
      <Stack.Screen
        name="RecordDetail"
        component={RecordDetailScreen}
        options={{ title: 'Record' }}
      />
    </Stack.Navigator>
  );
}
