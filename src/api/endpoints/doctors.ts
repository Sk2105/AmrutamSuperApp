import { request } from '@/api/client';
import { mockRequest, TABLES } from '@/api/mockServer';
import type {
  Doctor,
  DoctorFilters,
  Paginated,
  ApiResult,
  Slot,
} from '@/types';

function matchesFilters(doctor: Doctor, filters: DoctorFilters): boolean {
  const q = filters.query.trim().toLowerCase();
  if (
    q &&
    !doctor.name.toLowerCase().includes(q) &&
    !doctor.specialty.toLowerCase().includes(q)
  ) {
    return false;
  }
  if (filters.specialty && doctor.specialty !== filters.specialty) return false;
  if (filters.minRating !== undefined && doctor.rating < filters.minRating)
    return false;
  if (filters.maxFee !== undefined && doctor.consultationFee > filters.maxFee)
    return false;
  if (filters.availableToday && !doctor.isAvailableToday) return false;
  return true;
}

export async function fetchDoctors(
  page: number,
  pageSize: number,
  filters: DoctorFilters,
): Promise<ApiResult<Paginated<Doctor>>> {
  return request(() =>
    mockRequest(() => {
      const filtered = TABLES.doctors.filter(d => matchesFilters(d, filters));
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

export async function fetchDoctorById(
  id: string,
): Promise<ApiResult<Doctor | null>> {
  return request(() =>
    mockRequest(() => TABLES.doctors.find(d => d.id === id) ?? null),
  );
}

// Slots are generated on-demand per doctor rather than pre-baked into the
// dataset — 5000 doctors x N slots would balloon memory for no benefit,
// since only one doctor's slots are ever viewed at a time.
export async function fetchSlotsForDoctor(
  doctorId: string,
): Promise<ApiResult<Slot[]>> {
  return request(() =>
    mockRequest(() => {
      const now = Date.now();
      const slots: Slot[] = Array.from({ length: 12 }, (_, i) => {
        const start = new Date(now + i * 45 * 60000);
        const end = new Date(start.getTime() + 30 * 60000);
        // Deterministic pseudo-randomness per doctor+index so re-fetching
        // the same doctor mostly looks stable within a session.
        const seed = (doctorId.length + i) % 5;
        const status: Slot['status'] =
          seed === 0 ? 'booked' : seed === 1 && i < 2 ? 'expired' : 'open';
        return {
          id: `${doctorId}_slot_${i}`,
          doctorId,
          startTime: start.toISOString(),
          endTime: end.toISOString(),
          status,
        };
      });
      return slots;
    }),
  );
}
