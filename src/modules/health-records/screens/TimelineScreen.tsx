import React, { useCallback, useMemo, useState } from 'react';
import { View, SectionList, StyleSheet } from 'react-native';
import { Text } from '@/components/design-system/Text';
import { Input } from '@/components/design-system/Input';
import { Button } from '@/components/design-system/Button';
import { Skeleton } from '@/components/design-system/Skeleton';
import { EmptyState } from '@/components/design-system/EmptyState';
import { ErrorState } from '@/components/design-system/ErrorState';
import { RecordCard } from '@/modules/health-records/components/RecordCard';
import { groupByMonth } from '@/modules/health-records/logic/groupByMonth';
import { useInfiniteList } from '@/hooks/useInfiniteList';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { fetchHealthRecords } from '@/api/endpoints/healthRecords';
import { useTheme } from '@/components/ThemeProvider';
import { spacing } from '@/components/design-system/theme';
import type { HealthRecordsScreenProps } from '@/navigation/HealthRecordsStack';
import type {
  HealthRecord,
  HealthRecordFilters,
  HealthRecordType,
} from '@/types';

const TYPE_FILTERS: { key: HealthRecordType; label: string }[] = [
  { key: 'lab_report', label: 'Lab Reports' },
  { key: 'prescription', label: 'Prescriptions' },
  { key: 'consultation', label: 'Consultations' },
  { key: 'vaccination', label: 'Vaccinations' },
  { key: 'allergy', label: 'Allergies' },
];

export function TimelineScreen({
  navigation,
}: HealthRecordsScreenProps<'Timeline'>) {
  const [query, setQuery] = useState('');
  const [activeTypes, setActiveTypes] = useState<HealthRecordType[]>([]);
  const debouncedQuery = useDebouncedValue(query);
  const { colors } = useTheme();

  const toggleType = (type: HealthRecordType) => {
    setActiveTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type],
    );
  };

  const filters: HealthRecordFilters = useMemo(
    () => ({
      query: debouncedQuery,
      types: activeTypes.length > 0 ? activeTypes : undefined,
    }),
    [debouncedQuery, activeTypes],
  );

  const fetcher = useCallback(
    (page: number, pageSize: number) =>
      fetchHealthRecords(page, pageSize, filters),
    [filters],
  );

  const resetKey = `${filters.query}|${(filters.types ?? []).join(',')}`;
  const { items, status, error, loadMore, refresh, isRefreshing, total } =
    useInfiniteList<HealthRecord>(fetcher, { resetKey, pageSize: 50 });

  const sections = useMemo(() => groupByMonth(items), [items]);

  if (status === 'loading') {
    return (
      <View style={styles.skeletonList}>
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} height={72} style={styles.skeletonRow} />
        ))}
      </View>
    );
  }

  if (status === 'error' && items.length === 0) {
    return <ErrorState error={error!} onRetry={refresh} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <Input
          accessibilityLabel="Search health records"
          placeholder="Search records"
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
        />
      </View>

      <View style={styles.filterRow}>
        {TYPE_FILTERS.map(({ key, label }) => (
          <Button
            key={key}
            label={label}
            variant={activeTypes.includes(key) ? 'primary' : 'secondary'}
            onPress={() => toggleType(key)}
            style={styles.chip}
          />
        ))}
      </View>

      {items.length === 0 ? (
        <EmptyState
          title="No records found"
          description="Try a different search or filter."
        />
      ) : (
        <>
          <Text variant="caption" color="muted" style={styles.count}>
            {total} records
          </Text>
          <SectionList
            sections={sections}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <RecordCard
                record={item}
                onPress={id =>
                  navigation.navigate('RecordDetail', { recordId: id })
                }
              />
            )}
            renderSectionHeader={({ section }) => (
              <View
                style={[
                  styles.sectionHeader,
                  { backgroundColor: colors.background },
                ]}
              >
                <Text variant="h3">{section.label}</Text>
              </View>
            )}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            onRefresh={refresh}
            refreshing={isRefreshing}
            stickySectionHeadersEnabled
            removeClippedSubviews
            initialNumToRender={12}
            maxToRenderPerBatch={12}
            windowSize={7}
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
    paddingBottom: spacing.xs,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    minHeight: 0,
  },
  count: { paddingHorizontal: spacing.md, paddingBottom: spacing.xs },
  sectionHeader: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  skeletonList: { padding: spacing.md, gap: spacing.sm },
  skeletonRow: { borderRadius: 12 },
});
