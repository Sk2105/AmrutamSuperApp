import {
  generateDoctors,
  generateProducts,
  generateHealthRecords,
} from '@/utils/generateMockData';
import type { Doctor, Product, HealthRecord } from '@/types';

const DOCTORS: Doctor[] = generateDoctors(5000);
const PRODUCTS: Product[] = generateProducts(20000);
const RECORDS: HealthRecord[] = generateHealthRecords(10000);

export type MockFailureMode =
  | 'none'
  | 'timeout'
  | 'random_failure'
  | 'empty'
  | 'partial'
  | 'invalid_json'
  | 'session_expired';
let forcedMode: MockFailureMode | null = null;
export function forceFailureMode(mode: MockFailureMode | null) {
  forcedMode = mode;
}

function rollFailureMode(): MockFailureMode {
  if (forcedMode) return forcedMode;
  const roll = Math.random();
  if (roll < 0.02) return 'timeout';
  if (roll < 0.04) return 'random_failure';
  if (roll < 0.05) return 'invalid_json';
  if (roll < 0.06) return 'session_expired';
  return 'none';
}

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export const TABLES = {
  doctors: DOCTORS,
  products: PRODUCTS,
  records: RECORDS,
};

export async function mockRequest<T>(resolver: () => T): Promise<T> {
  const mode = rollFailureMode();
  const latency = 150 + Math.random() * 400;
  await delay(latency);

  switch (mode) {
    case 'timeout':
      await delay(30000);
      return resolver();
    case 'random_failure':
      throw Object.assign(new Error('Upstream 500'), { status: 500 });
    case 'session_expired':
      throw Object.assign(new Error('Session expired'), { status: 401 });
    case 'invalid_json':
      return 'not-valid-json' as unknown as T;
    case 'empty':
      return (Array.isArray(resolver()) ? [] : null) as unknown as T;
    case 'partial': {
      const full = resolver();
      if (Array.isArray(full))
        return full.slice(0, Math.ceil(full.length / 2)) as unknown as T;
      return full;
    }
    case 'none':
    default:
      return resolver();
  }
}
