import React, { useEffect, useState } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Text } from '@/components/design-system/Text';
import { Card } from '@/components/design-system/Card';
import { Button } from '@/components/design-system/Button';
import { EmptyState } from '@/components/design-system/EmptyState';
import { useShopStore } from '@/store/shopStore';
import { fetchProductById } from '@/api/endpoints/products';
import { spacing } from '@/components/design-system/theme';
import type { ShopScreenProps } from '@/navigation/ShopStack';
import type { CartLine } from '@/types';

export function CartScreen({ navigation }: ShopScreenProps<'Cart'>) {
  const cart = useShopStore(s => s.cart);
  const updateItemQuantity = useShopStore(s => s.updateItemQuantity);
  const removeItem = useShopStore(s => s.removeItem);
  const subtotal = useShopStore(s => s.subtotal());

  const [titles, setTitles] = useState<Record<string, string>>({});
  useEffect(() => {
    const missing = cart.filter(line => !titles[line.productId]);
    if (missing.length === 0) return;
    void Promise.all(
      missing.map(line => fetchProductById(line.productId)),
    ).then(results => {
      setTitles(prev => {
        const next = { ...prev };
        results.forEach((result, i) => {
          if (result.ok && result.data)
            next[missing[i]!.productId] = result.data.title;
        });
        return next;
      });
    });
  }, [cart]);

  if (cart.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        description="Add products to see them here."
      />
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={cart}
        keyExtractor={item => item.productId}
        contentContainerStyle={styles.list}
        renderItem={({ item }: { item: CartLine }) => (
          <Card style={styles.row}>
            <Text variant="body" style={styles.name}>
              {titles[item.productId] ?? 'Loading…'}
            </Text>
            <View style={styles.qtyControls}>
              <Button
                label="−"
                variant="secondary"
                onPress={() =>
                  updateItemQuantity(item.productId, item.quantity - 1)
                }
                style={styles.qtyButton}
              />
              <Text variant="body">{item.quantity}</Text>
              <Button
                label="+"
                variant="secondary"
                onPress={() =>
                  updateItemQuantity(item.productId, item.quantity + 1)
                }
                style={styles.qtyButton}
              />
            </View>
            <Text variant="body" style={styles.lineTotal}>
              ₹{item.unitPrice * item.quantity}
            </Text>
            <Button
              label="Remove"
              variant="destructive"
              onPress={() => removeItem(item.productId)}
              style={styles.removeButton}
            />
          </Card>
        )}
      />
      <View style={styles.footer}>
        <Text variant="h3">Subtotal: ₹{subtotal}</Text>
        <Button
          label="Checkout"
          onPress={() => navigation.navigate('Checkout')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: spacing.md, gap: spacing.sm },
  row: { gap: spacing.xs, marginBottom: spacing.sm },
  name: { fontWeight: '600' },
  qtyControls: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  qtyButton: { width: 40, paddingHorizontal: 0, minHeight: 36 },
  lineTotal: { fontWeight: '600' },
  removeButton: { marginTop: spacing.xs },
  footer: {
    padding: spacing.md,
    gap: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
