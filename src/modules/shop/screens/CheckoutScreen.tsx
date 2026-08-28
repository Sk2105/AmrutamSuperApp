import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '@/components/design-system/Text';
import { Button } from '@/components/design-system/Button';
import { Card } from '@/components/design-system/Card';
import { useShopStore } from '@/store/shopStore';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { spacing } from '@/components/design-system/theme';
import type { ShopScreenProps } from '@/navigation/ShopStack';

export function CheckoutScreen({ navigation }: ShopScreenProps<'Checkout'>) {
  const cart = useShopStore(s => s.cart);
  const subtotal = useShopStore(s => s.subtotal());
  const itemCount = useShopStore(s => s.itemCount());
  const checkout = useShopStore(s => s.checkout);
  const isOnline = useNetworkStatus();
  const [placing, setPlacing] = useState(false);

  const shipping = subtotal > 500 ? 0 : 49;
  const total = subtotal + shipping;

  const handlePlaceOrder = async () => {
    setPlacing(true);
    await checkout();
    setPlacing(false);
    navigation.popToTop();
  };

  return (
    <View style={styles.container}>
      <Card style={styles.summaryCard}>
        <Text variant="h3">Order Summary</Text>
        <Row label={`Items (${itemCount})`} value={`₹${subtotal}`} />
        <Row
          label="Shipping"
          value={shipping === 0 ? 'Free' : `₹${shipping}`}
        />
        <View style={styles.divider} />
        <Row label="Total" value={`₹${total}`} bold />
      </Card>

      {!isOnline && (
        <Card style={styles.offlineNotice}>
          <Text variant="body" color="warning">
            You're currently offline. Your order will be queued and placed
            automatically once your connection is back.
          </Text>
        </Card>
      )}

      <Button
        label={isOnline ? 'Place Order' : 'Queue Order (Offline)'}
        onPress={handlePlaceOrder}
        loading={placing}
        disabled={cart.length === 0}
      />
    </View>
  );
}

function Row({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <View style={styles.row}>
      <Text variant="body" style={bold ? styles.bold : undefined}>
        {label}
      </Text>
      <Text variant="body" style={bold ? styles.bold : undefined}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.md, gap: spacing.md },
  summaryCard: { gap: spacing.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  bold: { fontWeight: '700' },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#8884',
    marginVertical: spacing.xs,
  },
  offlineNotice: { backgroundColor: 'transparent' },
});
