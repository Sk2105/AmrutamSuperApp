import { request } from '@/api/client';
import { mockRequest, TABLES } from '@/api/mockServer';
import type {
  HealthRecord,
  HealthRecordFilters,
  Paginated,
  ApiResult,
} from '@/types';

function matchesFilters(
  record: HealthRecord,
  filters: HealthRecordFilters,
): boolean {
  const q = filters.query.trim().toLowerCase();
  if (
    q &&
    !record.title.toLowerCase().includes(q) &&
    !record.summary.toLowerCase().includes(q)
  ) {
    return false;
  }
  if (
    filters.types &&
    filters.types.length > 0 &&
    !filters.types.includes(record.type)
  )
    return false;
  if (
    filters.tags &&
    filters.tags.length > 0 &&
    !record.tags.some(t => filters.tags!.includes(t))
  ) {
    return false;
  }
  return true;
}

export async function fetchHealthRecords(
  page: number,
  pageSize: number,
  filters: HealthRecordFilters,
): Promise<ApiResult<Paginated<HealthRecord>>> {
  return request(() =>
    mockRequest(() => {
      const filtered = TABLES.records
        .filter(r => matchesFilters(r, filters))
        .sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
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

export async function fetchHealthRecordById(
  id: string,
): Promise<ApiResult<HealthRecord | null>> {
  return request(() =>
    mockRequest(() => TABLES.records.find(r => r.id === id) ?? null),
  );
}
