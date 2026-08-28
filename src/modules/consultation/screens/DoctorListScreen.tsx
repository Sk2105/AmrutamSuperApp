import React, { useCallback, useMemo, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Text } from '@/components/design-system/Text';
import { Input } from '@/components/design-system/Input';
import { Button } from '@/components/design-system/Button';
import { Skeleton } from '@/components/design-system/Skeleton';
import { EmptyState } from '@/components/design-system/EmptyState';
import { ErrorState } from '@/components/design-system/ErrorState';
import { DoctorCard } from '@/modules/consultation/components/DoctorCard';
import { useInfiniteList } from '@/hooks/useInfiniteList';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { fetchDoctors } from '@/api/endpoints/doctors';
import { spacing } from '@/components/design-system/theme';
import type { ConsultationScreenProps } from '@/navigation/ConsultationStack';
import type { Doctor, DoctorFilters } from '@/types';

const SPECIALTIES = [
  'Panchakarma',
  'Kayachikitsa',
  'Dermatology',
  'Nutrition',
  'Pediatrics',
];

export function DoctorListScreen({
  navigation,
}: ConsultationScreenProps<'DoctorList'>) {
  const [query, setQuery] = useState('');
  const [specialty, setSpecialty] = useState<string | undefined>(undefined);
  const [availableToday, setAvailableToday] = useState(false);
  const debouncedQuery = useDebouncedValue(query);

  const filters: DoctorFilters = useMemo(
    () => ({
      query: debouncedQuery,
      specialty,
      availableToday: availableToday || undefined,
    }),
    [debouncedQuery, specialty, availableToday],
  );

  const fetcher = useCallback(
    (page: number, pageSize: number) => fetchDoctors(page, pageSize, filters),
    [filters],
  );

  const resetKey = `${filters.query}|${filters.specialty}|${filters.availableToday}`;
  const { items, status, error, loadMore, refresh, isRefreshing, total } =
    useInfiniteList<Doctor>(fetcher, {
      resetKey,
    });

  const renderItem = useCallback(
    ({ item }: { item: Doctor }) => (
      <DoctorCard
        doctor={item}
        onPress={id => navigation.navigate('DoctorDetail', { doctorId: id })}
      />
    ),
    [navigation],
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <Input
          accessibilityLabel="Search doctors by name or specialty"
          placeholder="Search doctors or specialty"
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
        />
      </View>

      <View style={styles.filterRow}>
        {SPECIALTIES.map(s => (
          <Button
            key={s}
            label={s}
            variant={specialty === s ? 'primary' : 'secondary'}
            onPress={() => setSpecialty(specialty === s ? undefined : s)}
            style={styles.chip}
          />
        ))}
        <Button
          label="Available today"
          variant={availableToday ? 'primary' : 'secondary'}
          onPress={() => setAvailableToday(v => !v)}
          style={styles.chip}
        />
      </View>

      <View style={styles.upcomingLink}>
        <Button
          label="My Upcoming Consultations"
          variant="secondary"
          onPress={() => navigation.navigate('UpcomingConsultations')}
        />
      </View>

      {status === 'loading' ? (
        <View style={styles.skeletonList}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} height={80} style={styles.skeletonRow} />
          ))}
        </View>
      ) : status === 'error' && items.length === 0 ? (
        <ErrorState error={error!} onRetry={refresh} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No doctors found"
          description="Try adjusting your search or filters."
        />
      ) : (
        <>
          <Text variant="caption" color="muted" style={styles.count}>
            {total} doctors
          </Text>
          <FlashList
            data={items}
            renderItem={renderItem}
            keyExtractor={item => item.id}
            estimatedItemSize={88}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            onRefresh={refresh}
            refreshing={isRefreshing}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchBar: { padding: spacing.md, paddingBottom: spacing.sm },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    minHeight: 0,
  },
  upcomingLink: { padding: spacing.md },
  count: { paddingHorizontal: spacing.md, paddingBottom: spacing.xs },
  skeletonList: { padding: spacing.md, gap: spacing.sm },
  skeletonRow: { borderRadius: 12 },
});
