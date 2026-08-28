import { useCallback, useEffect, useRef, useState } from 'react';
import type { ApiError, ApiResult, Paginated } from '@/types';

type Fetcher<T> = (
  page: number,
  pageSize: number,
) => Promise<ApiResult<Paginated<T>>>;

interface UseInfiniteListOptions {
  pageSize?: number;
  resetKey?: string | number;
}

interface UseInfiniteListResult<T> {
  items: T[];
  status: 'idle' | 'loading' | 'loading_more' | 'success' | 'error';
  error: ApiError | null;
  hasMore: boolean;
  total: number;
  loadMore: () => void;
  refresh: () => void;
  isRefreshing: boolean;
}

export function useInfiniteList<T>(
  fetcher: Fetcher<T>,
  { pageSize = 20, resetKey }: UseInfiniteListOptions = {},
): UseInfiniteListResult<T> {
  const [items, setItems] = useState<T[]>([]);
  const [status, setStatus] =
    useState<UseInfiniteListResult<T>['status']>('idle');
  const [error, setError] = useState<ApiError | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [total, setTotal] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const pageRef = useRef(0);
  const inFlightRef = useRef(false);

  const load = useCallback(
    async (page: number, mode: 'initial' | 'more' | 'refresh') => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      setStatus(mode === 'more' ? 'loading_more' : 'loading');
      if (mode === 'refresh') setIsRefreshing(true);

      const result = await fetcher(page, pageSize);

      if (result.ok) {
        setItems(prev =>
          mode === 'more' ? [...prev, ...result.data.items] : result.data.items,
        );
        setHasMore(result.data.hasMore);
        setTotal(result.data.total);
        setStatus('success');
        setError(null);
        pageRef.current = page;
      } else {
        setError(result.error);
        setStatus('error');
      }

      setIsRefreshing(false);
      inFlightRef.current = false;
    },
    [fetcher, pageSize],
  );

  useEffect(() => {
    pageRef.current = 0;
    setItems([]);
    void load(0, 'initial');
  }, [resetKey]);

  const loadMore = useCallback(() => {
    if (!hasMore || inFlightRef.current || status === 'error') return;
    void load(pageRef.current + 1, 'more');
  }, [hasMore, load, status]);

  const refresh = useCallback(() => {
    void load(0, 'refresh');
  }, [load]);

  return {
    items,
    status,
    error,
    hasMore,
    total,
    loadMore,
    refresh,
    isRefreshing,
  };
}
