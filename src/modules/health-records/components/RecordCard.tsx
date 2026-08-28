import React, { memo } from 'react';
import { View, Pressable, Image, StyleSheet } from 'react-native';
import { Text } from '@/components/design-system/Text';
import { Card } from '@/components/design-system/Card';
import { useTheme } from '@/components/ThemeProvider';
import { spacing } from '@/components/design-system/theme';
import type { HealthRecord, HealthRecordType } from '@/types';

interface RecordCardProps {
  record: HealthRecord;
  onPress: (recordId: string) => void;
}

const TYPE_LABELS: Record<HealthRecordType, string> = {
  lab_report: 'Lab Report',
  prescription: 'Prescription',
  consultation: 'Consultation',
  vaccination: 'Vaccination',
  allergy: 'Allergy',
};

function RecordCardBase({ record, onPress }: RecordCardProps) {
  const { colors } = useTheme();
  const attachment = record.attachments[0];

  return (
    <Pressable
      onPress={() => onPress(record.id)}
      accessibilityRole="button"
      accessibilityLabel={`View ${record.title}`}
    >
      <Card style={styles.card}>
        {attachment && (
          <Image
            source={{ uri: attachment.thumbnailUrl }}
            style={styles.thumbnail}
            accessibilityIgnoresInvertColors
            accessibilityLabel={
              attachment.kind === 'pdf'
                ? 'PDF attachment preview'
                : 'Image attachment preview'
            }
          />
        )}
        <View style={styles.info}>
          <View
            style={[styles.typeBadge, { backgroundColor: colors.surfaceMuted }]}
          >
            <Text variant="caption" color="primary">
              {TYPE_LABELS[record.type]}
            </Text>
          </View>
          <Text variant="h3" numberOfLines={1}>
            {record.title}
          </Text>
          <Text variant="caption" color="muted" numberOfLines={1}>
            {record.summary}
          </Text>
          <View style={styles.tagRow}>
            {record.tags.map(tag => (
              <Text
                key={tag}
                variant="caption"
                color="muted"
                style={styles.tag}
              >
                #{tag}
              </Text>
            ))}
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

export const RecordCard = memo(
  RecordCardBase,
  (prev, next) => prev.record.id === next.record.id,
);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    marginHorizontal: spacing.md,
    marginVertical: spacing.xs,
  },
  thumbnail: { width: 56, height: 56, borderRadius: 8 },
  info: { flex: 1, gap: 2 },
  typeBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: 2,
  },
  tagRow: { flexDirection: 'row', gap: spacing.xs, marginTop: 2 },
  tag: { fontSize: 11 },
});
