import React, { useCallback, useMemo, useState } from "react";
import { View, StyleSheet } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { Text } from "@/components/design-system/Text";
import { Input } from "@/components/design-system/Input";
import { Button } from "@/components/design-system/Button";
import { Skeleton } from "@/components/design-system/Skeleton";
import { EmptyState } from "@/components/design-system/EmptyState";
import { ErrorState } from "@/components/design-system/ErrorState";
import { ProductCard } from "@/modules/shop/components/ProductCard";
import { useInfiniteList } from "@/hooks/useInfiniteList";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { fetchProducts } from "@/api/endpoints/products";
import { useShopStore } from "@/store/shopStore";
import { spacing } from "@/components/design-system/theme";
import type { ShopScreenProps } from "@/navigation/ShopStack";
import type { Product, ProductFilters } from "@/types";

const CATEGORIES = ["Herbal Oils", "Immunity", "Skin Care", "Digestive", "Supplements", "Personal Care"];
const SORT_OPTIONS: { key: NonNullable<ProductFilters["sortBy"]>; label: string }[] = [
  { key: "relevance", label: "Relevance" },
  { key: "price_asc", label: "Price ↑" },
  { key: "price_desc", label: "Price ↓" },
  { key: "rating_desc", label: "Rating" },
];

export function ProductListScreen({ navigation }: ShopScreenProps<"ProductList">) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | undefined>(undefined);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<ProductFilters["sortBy"]>("relevance");
  const debouncedQuery = useDebouncedValue(query);

  const wishlist = useShopStore((s) => s.wishlist);
  const toggleWishlist = useShopStore((s) => s.toggleWishlist);
  const addItem = useShopStore((s) => s.addItem);
  const itemCount = useShopStore((s) => s.itemCount());

  const filters: ProductFilters = useMemo(
    () => ({ query: debouncedQuery, category, inStockOnly: inStockOnly || undefined, sortBy }),
    [debouncedQuery, category, inStockOnly, sortBy]
  );

  const fetcher = useCallback(
    (page: number, pageSize: number) => fetchProducts(page, pageSize, filters),
    [filters]
  );

  const resetKey = `${filters.query}|${filters.category}|${filters.inStockOnly}|${filters.sortBy}`;
  const { items, status, error, loadMore, refresh, isRefreshing, total } = useInfiniteList<Product>(fetcher, {
    resetKey,
    pageSize: 30,
  });

  const renderItem = useCallback(
    ({ item }: { item: Product }) => (
      <ProductCard
        product={item}
        isWishlisted={wishlist.includes(item.id)}
        onPress={(id) => navigation.navigate("ProductDetail", { productId: id })}
        onToggleWishlist={toggleWishlist}
        onAddToCart={addItem}
      />
    ),
    [wishlist, toggleWishlist, addItem, navigation]
  );

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <View style={styles.searchWrap}>
          <Input
            accessibilityLabel="Search products"
            placeholder="Search products"
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
          />
        </View>
        <Button label={`Cart (${itemCount})`} variant="secondary" onPress={() => navigation.navigate("Cart")} />
      </View>

      <View style={styles.filterRow}>
        {CATEGORIES.map((c) => (
          <Button
            key={c}
            label={c}
            variant={category === c ? "primary" : "secondary"}
            onPress={() => setCategory(category === c ? undefined : c)}
            style={styles.chip}
          />
        ))}
        <Button
          label="In stock"
          variant={inStockOnly ? "primary" : "secondary"}
          onPress={() => setInStockOnly((v) => !v)}
          style={styles.chip}
        />
      </View>

      <View style={styles.filterRow}>
        {SORT_OPTIONS.map((opt) => (
          <Button
            key={opt.key}
            label={opt.label}
            variant={sortBy === opt.key ? "primary" : "secondary"}
            onPress={() => setSortBy(opt.key)}
            style={styles.chip}
          />
        ))}
      </View>

      {status === "loading" ? (
        <View style={styles.skeletonGrid}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} height={180} style={styles.skeletonCell} />
          ))}
        </View>
      ) : status === "error" && items.length === 0 ? (
        <ErrorState error={error!} onRetry={refresh} />
      ) : items.length === 0 ? (
        <EmptyState title="No products found" description="Try a different search or filter." />
      ) : (
        <>
          <Text variant="caption" color="muted" style={styles.count}>{total} products</Text>
          <FlashList
            data={items}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            numColumns={2}
            estimatedItemSize={230}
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
  topBar: { flexDirection: "row", gap: spacing.sm, padding: spacing.md, paddingBottom: spacing.sm, alignItems: "center" },
  searchWrap: { flex: 1 },
  filterRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs, paddingHorizontal: spacing.md, paddingBottom: spacing.xs },
  chip: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs, minHeight: 0 },
  count: { paddingHorizontal: spacing.md, paddingBottom: spacing.xs },
  skeletonGrid: { flexDirection: "row", flexWrap: "wrap", padding: spacing.md, gap: spacing.sm },
  skeletonCell: { width: "47%", borderRadius: 12 },
});
