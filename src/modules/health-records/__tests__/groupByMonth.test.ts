import {
  groupByMonth,
  extractAllTags,
} from '@/modules/health-records/logic/groupByMonth';
import type { HealthRecord } from '@/types';

function makeRecord(overrides: Partial<HealthRecord> = {}): HealthRecord {
  return {
    id: 'r1',
    type: 'lab_report',
    title: 'Blood Panel',
    date: '2026-08-15T00:00:00.000Z',
    tags: ['routine'],
    summary: 'summary',
    attachments: [],
    ...overrides,
  };
}

describe('groupByMonth', () => {
  it('returns an empty array for no records', () => {
    expect(groupByMonth([])).toEqual([]);
  });

  it('groups records within the same month into one section', () => {
    const records = [
      makeRecord({ id: 'a', date: '2026-08-02T00:00:00.000Z' }),
      makeRecord({ id: 'b', date: '2026-08-20T00:00:00.000Z' }),
    ];
    const sections = groupByMonth(records);
    expect(sections).toHaveLength(1);
    expect(sections[0]!.label).toBe('August 2026');
    expect(sections[0]!.data.map(r => r.id)).toEqual(['a', 'b']);
  });

  it('creates a new section per month, preserving input order', () => {
    const records = [
      makeRecord({ id: 'a', date: '2026-08-10T00:00:00.000Z' }),
      makeRecord({ id: 'b', date: '2026-07-10T00:00:00.000Z' }),
      makeRecord({ id: 'c', date: '2026-08-05T00:00:00.000Z' }),
    ];
    const sections = groupByMonth(records);
    expect(sections.map(s => s.key)).toEqual(['2026-08', '2026-07', '2026-08']);
  });

  it('labels sections across year boundaries correctly', () => {
    const records = [
      makeRecord({ id: 'a', date: '2025-12-31T00:00:00.000Z' }),
      makeRecord({ id: 'b', date: '2026-01-01T00:00:00.000Z' }),
    ];
    const sections = groupByMonth(records);
    expect(sections.map(s => s.label)).toEqual([
      'December 2025',
      'January 2026',
    ]);
  });
});

describe('extractAllTags', () => {
  it('returns a deduplicated, sorted list of tags', () => {
    const records = [
      makeRecord({ tags: ['urgent', 'routine'] }),
      makeRecord({ tags: ['routine', 'annual'] }),
    ];
    expect(extractAllTags(records)).toEqual(['annual', 'routine', 'urgent']);
  });

  it('returns an empty array when no records have tags', () => {
    expect(extractAllTags([makeRecord({ tags: [] })])).toEqual([]);
  });
});
