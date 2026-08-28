import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  Image,
} from 'react-native';
import { Text } from '@/components/design-system/Text';
import { Button } from '@/components/design-system/Button';
import { ErrorState } from '@/components/design-system/ErrorState';
import { SlotPicker } from '@/modules/consultation/components/SlotPicker';
import { fetchDoctorById, fetchSlotsForDoctor } from '@/api/endpoints/doctors';
import { useConsultationStore } from '@/store/consultationStore';
import { spacing } from '@/components/design-system/theme';
import type { ConsultationScreenProps } from '@/navigation/ConsultationStack';
import type { Doctor, Slot, ApiError } from '@/types';

export function DoctorDetailScreen({
  route,
  navigation,
}: ConsultationScreenProps<'DoctorDetail'>) {
  const { doctorId } = route.params;
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [booking, setBooking] = useState(false);
  const bookSlot = useConsultationStore(s => s.bookSlot);

  const load = async () => {
    setLoading(true);
    setError(null);
    const [doctorResult, slotsResult] = await Promise.all([
      fetchDoctorById(doctorId),
      fetchSlotsForDoctor(doctorId),
    ]);

    if (!doctorResult.ok) {
      setError(doctorResult.error);
    } else {
      setDoctor(doctorResult.data);
    }
    if (slotsResult.ok) {
      setSlots(slotsResult.data as Slot[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, [doctorId]);

  const handleBook = async () => {
    if (!selectedSlot) return;
    setBooking(true);
    const success = await bookSlot(selectedSlot, 'Patient');
    setBooking(false);
    if (success) {
      void load();
      setSelectedSlot(null);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator />
      </View>
    );
  }

  if (error || !doctor) {
    return (
      <ErrorState
        error={error ?? { code: 'UNKNOWN', message: 'Doctor not found.' }}
        onRetry={load}
      />
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Image
          source={{ uri: doctor.photoUrl }}
          style={styles.photo}
          accessibilityIgnoresInvertColors
        />
        <View style={styles.headerInfo}>
          <Text variant="h2">{doctor.name}</Text>
          <Text variant="body" color="muted">
            {doctor.specialty}
          </Text>
          <Text variant="caption" color="muted">
            {doctor.qualifications}
          </Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <Text variant="body">★ {doctor.rating.toFixed(1)}</Text>
        <Text variant="body">{doctor.yearsExperience} yrs experience</Text>
        <Text variant="body">₹{doctor.consultationFee}</Text>
      </View>

      <Text variant="caption" color="muted">
        Speaks: {doctor.languages.join(', ')}
      </Text>

      <Text variant="h3" style={styles.sectionTitle}>
        Available Slots
      </Text>
      {slots.length === 0 ? (
        <Text variant="body" color="muted">
          No slots available right now.
        </Text>
      ) : (
        <SlotPicker
          slots={slots}
          selectedSlotId={selectedSlot?.id ?? null}
          onSelect={setSelectedSlot}
        />
      )}

      <Button
        label={selectedSlot ? 'Confirm Booking' : 'Select a slot'}
        onPress={handleBook}
        disabled={!selectedSlot}
        loading={booking}
        style={styles.bookButton}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md, gap: spacing.md },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  photo: { width: 72, height: 72, borderRadius: 36 },
  headerInfo: { flex: 1, gap: 2 },
  statsRow: { flexDirection: 'row', gap: spacing.md },
  sectionTitle: { marginTop: spacing.sm },
  bookButton: { marginTop: spacing.md },
});
