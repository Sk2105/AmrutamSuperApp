export type ID = string;

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  hasMore: boolean;
}

export interface Doctor {
  id: ID;
  name: string;
  specialty: string;
  qualifications: string;
  yearsExperience: number;
  rating: number;
  consultationFee: number;
  languages: string[];
  photoUrl: string;
  city: string;
  isAvailableToday: boolean;
}

export interface Slot {
  id: ID;
  doctorId: ID;
  startTime: string;
  endTime: string;
  status: 'open' | 'held' | 'booked' | 'expired';
}

export interface Booking {
  id: ID;
  doctorId: ID;
  slotId: ID;
  patientName: string;
  status: 'confirmed' | 'cancelled' | 'pending_sync';
  createdAt: string;
  slotStartTime: string;
}

export interface DoctorFilters {
  query: string;
  specialty?: string;
  minRating?: number;
  maxFee?: number;
  availableToday?: boolean;
}

export interface Product {
  id: ID;
  title: string;
  category: string;
  price: number;
  mrp: number;
  rating: number;
  inStock: boolean;
  imageUrl: string;
  tags: string[];
}

export interface CartLine {
  productId: ID;
  quantity: number;
  unitPrice: number;
}

export interface ProductFilters {
  query: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  sortBy?: 'price_asc' | 'price_desc' | 'rating_desc' | 'relevance';
}

export type HealthRecordType =
  | 'lab_report'
  | 'prescription'
  | 'consultation'
  | 'vaccination'
  | 'allergy';

export interface Attachment {
  id: ID;
  kind: 'image' | 'pdf';
  url: string;
  thumbnailUrl: string;
}

export interface HealthRecord {
  id: ID;
  type: HealthRecordType;
  title: string;
  date: string; // ISO 8601
  tags: string[];
  summary: string;
  attachments: Attachment[];
}

export interface HealthRecordFilters {
  query: string;
  types?: HealthRecordType[];
  tags?: string[];
}

export type QueuedActionType =
  | 'CREATE_BOOKING'
  | 'CANCEL_BOOKING'
  | 'CHECKOUT_CART';

export interface QueuedAction<TPayload = unknown> {
  id: ID;
  type: QueuedActionType;
  payload: TPayload;
  createdAt: string;
  retryCount: number;
  status: 'pending' | 'syncing' | 'failed';
}

export interface ApiError {
  code:
    | 'TIMEOUT'
    | 'NETWORK'
    | 'SERVER'
    | 'INVALID_JSON'
    | 'SESSION_EXPIRED'
    | 'EMPTY'
    | 'UNKNOWN';
  message: string;
}

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError };
