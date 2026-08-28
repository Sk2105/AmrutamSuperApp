import React, { memo } from 'react';
import { View, Pressable, Image, StyleSheet } from 'react-native';
import { Text } from '@/components/design-system/Text';
import { Card } from '@/components/design-system/Card';
import { spacing } from '@/components/design-system/theme';
import type { Doctor } from '@/types';

interface DoctorCardProps {
  doctor: Doctor;
  onPress: (doctorId: string) => void;
}

function DoctorCardBase({ doctor, onPress }: DoctorCardProps) {
  return (
    <Pressable
      onPress={() => onPress(doctor.id)}
      accessibilityRole="button"
      accessibilityLabel={`View ${doctor.name}`}
    >
      <Card style={styles.card}>
        <Image
          source={{ uri: doctor.photoUrl }}
          style={styles.photo}
          accessibilityIgnoresInvertColors
        />
        <View style={styles.info}>
          <Text variant="h3" numberOfLines={1}>
            {doctor.name}
          </Text>
          <Text variant="caption" color="muted">
            {doctor.specialty} • {doctor.yearsExperience} yrs
          </Text>
          <View style={styles.metaRow}>
            <Text variant="caption" color="primary">
              ★ {doctor.rating.toFixed(1)}
            </Text>
            <Text variant="caption" color="muted">
              ₹{doctor.consultationFee}
            </Text>
            {doctor.isAvailableToday && (
              <Text variant="caption" color="success">
                Available today
              </Text>
            )}
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

export const DoctorCard = memo(
  DoctorCardBase,
  (prev, next) => prev.doctor.id === next.doctor.id,
);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    marginHorizontal: spacing.md,
    marginVertical: spacing.xs,
  },
  photo: { width: 56, height: 56, borderRadius: 28 },
  info: { flex: 1, justifyContent: 'center', gap: 2 },
  metaRow: { flexDirection: 'row', gap: spacing.sm, marginTop: 2 },
});
