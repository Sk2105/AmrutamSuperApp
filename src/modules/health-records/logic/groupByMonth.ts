import type { HealthRecord } from '@/types';

export interface TimelineSection {
  key: string;
  label: string;
  data: HealthRecord[];
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function groupByMonth(records: HealthRecord[]): TimelineSection[] {
  const sections: TimelineSection[] = [];
  let currentKey: string | null = null;
  let currentSection: TimelineSection | null = null;

  for (const record of records) {
    const date = new Date(record.date);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
      2,
      '0',
    )}`;

    if (key !== currentKey) {
      currentSection = {
        key,
        label: `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`,
        data: [],
      };
      sections.push(currentSection);
      currentKey = key;
    }
    currentSection!.data.push(record);
  }

  return sections;
}

export function extractAllTags(records: HealthRecord[]): string[] {
  const tagSet = new Set<string>();
  for (const record of records) {
    for (const tag of record.tags) tagSet.add(tag);
  }
  return Array.from(tagSet).sort();
}
