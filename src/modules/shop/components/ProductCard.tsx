import React, { memo } from 'react';
import { View, Pressable, Image, StyleSheet } from 'react-native';
import { Text } from '@/components/design-system/Text';
import { Card } from '@/components/design-system/Card';
import { useTheme } from '@/components/ThemeProvider';
import { spacing } from '@/components/design-system/theme';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onPress: (productId: string) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product) => void;
}

function ProductCardBase({
  product,
  isWishlisted,
  onPress,
  onToggleWishlist,
  onAddToCart,
}: ProductCardProps) {
  const { colors } = useTheme();
  const discountPct = Math.round(
    ((product.mrp - product.price) / product.mrp) * 100,
  );

  return (
    <Pressable
      onPress={() => onPress(product.id)}
      accessibilityRole="button"
      accessibilityLabel={`View ${product.title}`}
    >
      <Card style={styles.card}>
        <View style={styles.imageWrap}>
          <Image
            source={{ uri: product.imageUrl }}
            style={styles.image}
            accessibilityIgnoresInvertColors
          />
          <Pressable
            onPress={() => onToggleWishlist(product.id)}
            accessibilityRole="button"
            accessibilityLabel={
              isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'
            }
            hitSlop={8}
            style={styles.wishlistButton}
          >
            <Text
              style={{
                color: isWishlisted ? colors.error : colors.textMuted,
                fontSize: 18,
              }}
            >
              {isWishlisted ? '♥' : '♡'}
            </Text>
          </Pressable>
        </View>

        <Text variant="body" numberOfLines={2} style={styles.title}>
          {product.title}
        </Text>
        <Text variant="caption" color="muted">
          ★ {product.rating.toFixed(1)}
        </Text>

        <View style={styles.priceRow}>
          <Text variant="body" style={{ fontWeight: '700' }}>
            ₹{product.price}
          </Text>
          {discountPct > 0 && (
            <Text variant="caption" color="muted" style={styles.mrp}>
              ₹{product.mrp}
            </Text>
          )}
        </View>

        {!product.inStock ? (
          <Text variant="caption" color="error">
            Out of stock
          </Text>
        ) : (
          <Pressable
            onPress={() => onAddToCart(product)}
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.title} to cart`}
            style={[styles.addButton, { backgroundColor: colors.primary }]}
          >
            <Text
              variant="caption"
              style={{ color: colors.primaryText, fontWeight: '600' }}
            >
              Add to cart
            </Text>
          </Pressable>
        )}
      </Card>
    </Pressable>
  );
}

export const ProductCard = memo(
  ProductCardBase,
  (prev, next) =>
    prev.product.id === next.product.id &&
    prev.isWishlisted === next.isWishlisted,
);

const styles = StyleSheet.create({
  card: { flex: 1, margin: spacing.xs, gap: 4 },
  imageWrap: { position: 'relative' },
  image: { width: '100%', aspectRatio: 1, borderRadius: 8 },
  wishlistButton: { position: 'absolute', top: 4, right: 4, padding: 4 },
  title: { minHeight: 36 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.xs },
  mrp: { textDecorationLine: 'line-through' },
  addButton: {
    marginTop: 4,
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: 'center',
  },
});
