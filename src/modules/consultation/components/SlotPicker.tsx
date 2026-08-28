import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/design-system/Text';
import { useTheme } from '@/components/ThemeProvider';
import { isSlotExpired } from '@/modules/consultation/logic/bookingRules';
import { spacing, radius } from '@/components/design-system/theme';
import type { Slot } from '@/types';

interface SlotPickerProps {
  slots: Slot[];
  selectedSlotId: string | null;
  onSelect: (slot: Slot) => void;
}

export function SlotPicker({
  slots,
  selectedSlotId,
  onSelect,
}: SlotPickerProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.grid}>
      {slots.map(slot => {
        const expired = isSlotExpired(slot);
        const unavailable = slot.status === 'booked' || expired;
        const selected = slot.id === selectedSlotId;
        const time = new Date(slot.startTime).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        });

        return (
          <Pressable
            key={slot.id}
            disabled={unavailable}
            onPress={() => onSelect(slot)}
            accessibilityRole="button"
            accessibilityState={{ disabled: unavailable, selected }}
            accessibilityLabel={`${time}${unavailable ? ', unavailable' : ''}`}
            style={[
              styles.slot,
              {
                borderColor: selected ? colors.primary : colors.border,
                backgroundColor: selected ? colors.primary : colors.surface,
                opacity: unavailable ? 0.4 : 1,
              },
            ]}
          >
            <Text
              variant="caption"
              style={{ color: selected ? colors.primaryText : colors.text }}
            >
              {time}
            </Text>
            {unavailable && (
              <Text
                variant="caption"
                style={{
                  color: selected ? colors.primaryText : colors.textMuted,
                  fontSize: 10,
                }}
              >
                {slot.status === 'booked' ? 'Booked' : 'Expired'}
              </Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  slot: {
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    minWidth: 72,
  },
});
