import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  ActivityIndicator,
  Image,
  StyleSheet,
} from 'react-native';
import { Text } from '@/components/design-system/Text';
import { Button } from '@/components/design-system/Button';
import { ErrorState } from '@/components/design-system/ErrorState';
import { fetchProductById } from '@/api/endpoints/products';
import { useShopStore } from '@/store/shopStore';
import { spacing } from '@/components/design-system/theme';
import type { ShopScreenProps } from '@/navigation/ShopStack';
import type { Product, ApiError } from '@/types';

export function ProductDetailScreen({
  route,
  navigation,
}: ShopScreenProps<'ProductDetail'>) {
  const { productId } = route.params;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [quantity, setQuantity] = useState(1);
  const addItem = useShopStore(s => s.addItem);
  const wishlist = useShopStore(s => s.wishlist);
  const toggleWishlist = useShopStore(s => s.toggleWishlist);

  const load = async () => {
    setLoading(true);
    setError(null);
    const result = await fetchProductById(productId);
    if (result.ok) setProduct(result.data);
    else setError(result.error);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, [productId]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator />
      </View>
    );
  }

  if (error || !product) {
    return (
      <ErrorState
        error={error ?? { code: 'UNKNOWN', message: 'Product not found.' }}
        onRetry={load}
      />
    );
  }

  const isWishlisted = wishlist.includes(product.id);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Image
        source={{ uri: product.imageUrl }}
        style={styles.image}
        accessibilityIgnoresInvertColors
      />
      <Text variant="h2">{product.title}</Text>
      <Text variant="caption" color="muted">
        {product.category}
      </Text>
      <Text variant="body">★ {product.rating.toFixed(1)}</Text>

      <View style={styles.priceRow}>
        <Text variant="h2">₹{product.price}</Text>
        {product.mrp > product.price && (
          <Text variant="body" color="muted" style={styles.mrp}>
            ₹{product.mrp}
          </Text>
        )}
      </View>

      {!product.inStock && <Text color="error">Currently out of stock</Text>}

      <View style={styles.quantityRow}>
        <Button
          label="−"
          variant="secondary"
          onPress={() => setQuantity(q => Math.max(1, q - 1))}
          style={styles.qtyButton}
        />
        <Text variant="h3">{quantity}</Text>
        <Button
          label="+"
          variant="secondary"
          onPress={() => setQuantity(q => q + 1)}
          style={styles.qtyButton}
        />
      </View>

      <Button
        label="Add to Cart"
        onPress={() => {
          addItem(product, quantity);
          navigation.navigate('Cart');
        }}
        disabled={!product.inStock}
      />
      <Button
        label={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
        variant="secondary"
        onPress={() => toggleWishlist(product.id)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md, gap: spacing.sm },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  image: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 12,
    marginBottom: spacing.sm,
  },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm },
  mrp: { textDecorationLine: 'line-through' },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginVertical: spacing.sm,
  },
  qtyButton: { width: 48, paddingHorizontal: 0 },
});
