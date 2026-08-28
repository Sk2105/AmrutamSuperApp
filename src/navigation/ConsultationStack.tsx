import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DoctorListScreen } from '@/modules/consultation/screens/DoctorListScreen';
import { DoctorDetailScreen } from '@/modules/consultation/screens/DoctorDetailScreen';
import { UpcomingConsultationsScreen } from '@/modules/consultation/screens/UpcomingConsultationsScreen';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type ConsultationStackParamList = {
  DoctorList: undefined;
  DoctorDetail: { doctorId: string };
  UpcomingConsultations: undefined;
};

export type ConsultationScreenProps<
  T extends keyof ConsultationStackParamList,
> = NativeStackScreenProps<ConsultationStackParamList, T>;

const Stack = createNativeStackNavigator<ConsultationStackParamList>();

export function ConsultationStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShadowVisible: false }}>
      <Stack.Screen
        name="DoctorList"
        component={DoctorListScreen}
        options={{ title: 'Consultations' }}
      />
      <Stack.Screen
        name="DoctorDetail"
        component={DoctorDetailScreen}
        options={{ title: 'Doctor' }}
      />
      <Stack.Screen
        name="UpcomingConsultations"
        component={UpcomingConsultationsScreen}
        options={{ title: 'My Consultations' }}
      />
    </Stack.Navigator>
  );
}
