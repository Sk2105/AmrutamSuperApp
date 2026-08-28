import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  ActivityIndicator,
  Image,
  StyleSheet,
} from 'react-native';
import { Text } from '@/components/design-system/Text';
import { ErrorState } from '@/components/design-system/ErrorState';
import { useTheme } from '@/components/ThemeProvider';
import { fetchHealthRecordById } from '@/api/endpoints/healthRecords';
import { spacing, radius } from '@/components/design-system/theme';
import type { HealthRecordsScreenProps } from '@/navigation/HealthRecordsStack';
import type { HealthRecord, ApiError } from '@/types';

export function RecordDetailScreen({
  route,
}: HealthRecordsScreenProps<'RecordDetail'>) {
  const { recordId } = route.params;
  const [record, setRecord] = useState<HealthRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const { colors } = useTheme();

  const load = async () => {
    setLoading(true);
    setError(null);
    const result = await fetchHealthRecordById(recordId);
    if (result.ok) setRecord(result.data);
    else setError(result.error);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, [recordId]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator />
      </View>
    );
  }

  if (error || !record) {
    return (
      <ErrorState
        error={error ?? { code: 'UNKNOWN', message: 'Record not found.' }}
        onRetry={load}
      />
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text variant="h2">{record.title}</Text>
      <Text variant="caption" color="muted">
        {new Date(record.date).toLocaleDateString([], {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}
      </Text>

      <View style={styles.tagRow}>
        {record.tags.map(tag => (
          <View
            key={tag}
            style={[styles.tagChip, { backgroundColor: colors.surfaceMuted }]}
          >
            <Text variant="caption" color="primary">
              #{tag}
            </Text>
          </View>
        ))}
      </View>

      <Text variant="body" style={styles.summary}>
        {record.summary}
      </Text>

      {record.attachments.length > 0 && (
        <View style={styles.attachmentsSection}>
          <Text variant="h3">Attachments</Text>
          {record.attachments.map(attachment => (
            <View key={attachment.id} style={styles.attachmentRow}>
              <Image
                source={{
                  uri:
                    attachment.kind === 'pdf'
                      ? attachment.thumbnailUrl
                      : attachment.url,
                }}
                style={styles.attachmentImage}
                accessibilityIgnoresInvertColors
                accessibilityLabel={
                  attachment.kind === 'pdf'
                    ? 'PDF document thumbnail'
                    : 'Attached image, full preview'
                }
              />
              <Text variant="caption" color="muted">
                {attachment.kind === 'pdf' ? 'PDF document' : 'Image'}
              </Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md, gap: spacing.sm },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginVertical: spacing.xs,
  },
  tagChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  summary: { marginTop: spacing.sm },
  attachmentsSection: { marginTop: spacing.md, gap: spacing.sm },
  attachmentRow: { gap: spacing.xs },
  attachmentImage: { width: '100%', aspectRatio: 4 / 5, borderRadius: 12 },
});
