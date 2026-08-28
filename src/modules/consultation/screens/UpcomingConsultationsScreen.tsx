import React from 'react';
import { View, StyleSheet } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Text } from '@/components/design-system/Text';
import { Card } from '@/components/design-system/Card';
import { Button } from '@/components/design-system/Button';
import { EmptyState } from '@/components/design-system/EmptyState';
import { useConsultationStore } from '@/store/consultationStore';
import { spacing } from '@/components/design-system/theme';
import type { Booking } from '@/types';

export function UpcomingConsultationsScreen() {
  const bookings = useConsultationStore(s => s.bookings);
  const cancelBooking = useConsultationStore(s => s.cancelBooking);

  const upcoming = bookings
    .filter(b => b.status === 'confirmed' || b.status === 'pending_sync')
    .sort(
      (a, b) =>
        new Date(a.slotStartTime).getTime() -
        new Date(b.slotStartTime).getTime(),
    );

  if (upcoming.length === 0) {
    return (
      <EmptyState
        title="No upcoming consultations"
        description="Book a doctor to see it here."
      />
    );
  }

  return (
    <FlashList
      data={upcoming}
      keyExtractor={item => item.id}
      estimatedItemSize={100}
      contentContainerStyle={styles.list}
      renderItem={({ item }: { item: Booking }) => (
        <Card style={styles.card}>
          <Text variant="h3">
            {new Date(item.slotStartTime).toLocaleString([], {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
          <Text variant="caption" color="muted">
            Patient: {item.patientName}
          </Text>
          {item.status === 'pending_sync' && (
            <Text variant="caption" color="warning" style={styles.pending}>
              Pending sync — will confirm once you're back online
            </Text>
          )}
          <Button
            label="Cancel"
            variant="destructive"
            onPress={() => cancelBooking(item.id)}
            style={styles.cancelButton}
          />
        </Card>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.md, gap: spacing.sm },
  card: { gap: spacing.xs, marginBottom: spacing.sm },
  pending: { marginTop: 2 },
  cancelButton: { marginTop: spacing.sm },
});
