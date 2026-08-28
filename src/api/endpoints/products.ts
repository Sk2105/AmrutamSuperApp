import { request } from '@/api/client';
import { mockRequest, TABLES } from '@/api/mockServer';
import type { Product, ProductFilters, Paginated, ApiResult } from '@/types';

function matchesFilters(product: Product, filters: ProductFilters): boolean {
  const q = filters.query.trim().toLowerCase();
  if (
    q &&
    !product.title.toLowerCase().includes(q) &&
    !product.tags.some(t => t.includes(q))
  ) {
    return false;
  }
  if (filters.category && product.category !== filters.category) return false;
  if (filters.minPrice !== undefined && product.price < filters.minPrice)
    return false;
  if (filters.maxPrice !== undefined && product.price > filters.maxPrice)
    return false;
  if (filters.inStockOnly && !product.inStock) return false;
  return true;
}

function sortProducts(
  products: Product[],
  sortBy: ProductFilters['sortBy'],
): Product[] {
  const copy = [...products];
  switch (sortBy) {
    case 'price_asc':
      return copy.sort((a, b) => a.price - b.price);
    case 'price_desc':
      return copy.sort((a, b) => b.price - a.price);
    case 'rating_desc':
      return copy.sort((a, b) => b.rating - a.rating);
    default:
      return copy; // "relevance" — insertion order from the mock dataset
  }
}

export async function fetchProducts(
  page: number,
  pageSize: number,
  filters: ProductFilters,
): Promise<ApiResult<Paginated<Product>>> {
  return request(() =>
    mockRequest(() => {
      const filtered = sortProducts(
        TABLES.products.filter(p => matchesFilters(p, filters)),
        filters.sortBy,
      );
      const start = page * pageSize;
      const items = filtered.slice(start, start + pageSize);
      return {
        items,
        page,
        pageSize,
        total: filtered.length,
        hasMore: start + pageSize < filtered.length,
      };
    }),
  );
}

export async function fetchProductById(
  id: string,
): Promise<ApiResult<Product | null>> {
  return request(() =>
    mockRequest(() => TABLES.products.find(p => p.id === id) ?? null),
  );
}
