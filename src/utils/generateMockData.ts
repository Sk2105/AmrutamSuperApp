import type { Doctor, Product, HealthRecord, HealthRecordType } from '@/types';

function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(42);
const pick = <T>(arr: T[]): T => arr[Math.floor(rand() * arr.length)] as T;

const SPECIALTIES = [
  'Panchakarma',
  'Kayachikitsa',
  'Dermatology',
  'Nutrition',
  'Pediatrics',
  "Women's Health",
  'Joint & Bone Care',
  'Digestive Health',
];
const CITIES = ['Pune', 'Bengaluru', 'Delhi', 'Mumbai', 'Jaipur', 'Kochi'];
const LANGS = ['English', 'Hindi', 'Marathi', 'Tamil', 'Bengali'];

export function generateDoctors(count: number): Doctor[] {
  return Array.from({ length: count }, (_, i) => {
    const experience = 1 + Math.floor(rand() * 30);
    return {
      id: `doc_${i}`,
      name: `Dr. ${
        ['Anil', 'Priya', 'Ravi', 'Meera', 'Kabir', 'Asha'][i % 6]
      } ${['Sharma', 'Nair', 'Iyer', 'Gupta', 'Reddy'][i % 5]} ${i}`,
      specialty: pick(SPECIALTIES),
      qualifications: 'BAMS, MD (Ayurveda)',
      yearsExperience: experience,
      rating: Math.round((3 + rand() * 2) * 10) / 10,
      consultationFee: 200 + Math.floor(rand() * 15) * 50,
      languages: [pick(LANGS), pick(LANGS)],
      photoUrl: `https://picsum.photos/seed/doc${i}/200/200`,
      city: pick(CITIES),
      isAvailableToday: rand() > 0.5,
    };
  });
}

const CATEGORIES = [
  'Herbal Oils',
  'Immunity',
  'Skin Care',
  'Digestive',
  'Supplements',
  'Personal Care',
];

export function generateProducts(count: number): Product[] {
  return Array.from({ length: count }, (_, i) => {
    const mrp = 100 + Math.floor(rand() * 40) * 25;
    const discount = rand() * 0.3;
    return {
      id: `prod_${i}`,
      title: `${pick(CATEGORIES)} Product ${i}`,
      category: pick(CATEGORIES),
      price: Math.round(mrp * (1 - discount)),
      mrp,
      rating: Math.round((3 + rand() * 2) * 10) / 10,
      inStock: rand() > 0.1,
      imageUrl: `https://picsum.photos/seed/prod${i}/300/300`,
      tags: [pick(CATEGORIES).toLowerCase(), 'ayurvedic', 'organic'].slice(
        0,
        1 + Math.floor(rand() * 3),
      ),
    };
  });
}

const RECORD_TYPES: HealthRecordType[] = [
  'lab_report',
  'prescription',
  'consultation',
  'vaccination',
  'allergy',
];
const TAGS = ['routine', 'urgent', 'follow-up', 'annual', 'chronic-care'];

export function generateHealthRecords(count: number): HealthRecord[] {
  const now = Date.now();
  return Array.from({ length: count }, (_, i) => {
    const daysAgo = Math.floor(rand() * 365 * 5);
    const date = new Date(now - daysAgo * 86400000).toISOString();
    const type = pick(RECORD_TYPES);
    const hasAttachment = rand() > 0.4;
    return {
      id: `rec_${i}`,
      type,
      title: `${type.replace('_', ' ')} #${i}`,
      date,
      tags: [pick(TAGS)],
      summary: `Auto-generated ${type} record for demo purposes.`,
      attachments: hasAttachment
        ? [
            {
              id: `att_${i}`,
              kind: rand() > 0.5 ? 'image' : 'pdf',
              url: `https://picsum.photos/seed/rec${i}/400/500`,
              thumbnailUrl: `https://picsum.photos/seed/rec${i}/100/120`,
            },
          ]
        : [],
    };
  });
}
