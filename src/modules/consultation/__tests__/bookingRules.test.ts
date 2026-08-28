import {
  validateBooking,
  isSlotExpired,
} from '@/modules/consultation/logic/bookingRules';
import type { Booking, Slot } from '@/types';

const NOW = new Date('2026-08-26T10:00:00.000Z');

function makeSlot(overrides: Partial<Slot> = {}): Slot {
  return {
    id: 'slot_1',
    doctorId: 'doc_1',
    startTime: '2026-08-26T11:00:00.000Z',
    endTime: '2026-08-26T11:30:00.000Z',
    status: 'open',
    ...overrides,
  };
}

function makeBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: 'booking_1',
    doctorId: 'doc_1',
    slotId: 'slot_1',
    patientName: 'Test Patient',
    status: 'confirmed',
    createdAt: NOW.toISOString(),
    slotStartTime: '2026-08-26T11:00:00.000Z',
    ...overrides,
  };
}

describe('validateBooking', () => {
  it('allows booking an open slot with no conflicts', () => {
    const result = validateBooking(makeSlot(), [], NOW);
    expect(result).toEqual({ allowed: true });
  });

  it('rejects a missing slot', () => {
    const result = validateBooking(undefined, [], NOW);
    expect(result).toEqual({ allowed: false, reason: 'SLOT_NOT_FOUND' });
  });

  it('rejects an already-booked slot', () => {
    const result = validateBooking(makeSlot({ status: 'booked' }), [], NOW);
    expect(result).toEqual({ allowed: false, reason: 'SLOT_ALREADY_BOOKED' });
  });

  it("rejects a slot whose end time has passed, even if status wasn't updated", () => {
    const pastSlot = makeSlot({
      status: 'open',
      startTime: '2026-08-26T08:00:00.000Z',
      endTime: '2026-08-26T08:30:00.000Z',
    });
    const result = validateBooking(pastSlot, [], NOW);
    expect(result).toEqual({ allowed: false, reason: 'SLOT_EXPIRED' });
  });

  it('rejects a slot explicitly marked expired', () => {
    const result = validateBooking(makeSlot({ status: 'expired' }), [], NOW);
    expect(result).toEqual({ allowed: false, reason: 'SLOT_EXPIRED' });
  });

  it('rejects double-booking the exact same doctor+slot', () => {
    const slot = makeSlot();
    const existing = [
      makeBooking({ doctorId: slot.doctorId, slotId: slot.id }),
    ];
    const result = validateBooking(slot, existing, NOW);
    expect(result).toEqual({
      allowed: false,
      reason: 'DOUBLE_BOOKING_SAME_DOCTOR',
    });
  });

  it("rejects a different doctor's slot that overlaps an existing booking", () => {
    const slot = makeSlot({ id: 'slot_2', doctorId: 'doc_2' });
    const existing = [makeBooking({ doctorId: 'doc_1', slotId: 'slot_1' })];
    const result = validateBooking(slot, existing, NOW);
    expect(result).toEqual({ allowed: false, reason: 'OVERLAPPING_TIME' });
  });

  it('allows a non-overlapping slot with a different doctor', () => {
    const slot = makeSlot({
      id: 'slot_2',
      doctorId: 'doc_2',
      startTime: '2026-08-26T14:00:00.000Z',
      endTime: '2026-08-26T14:30:00.000Z',
    });
    const existing = [makeBooking()];
    const result = validateBooking(slot, existing, NOW);
    expect(result).toEqual({ allowed: true });
  });

  it('ignores cancelled bookings when checking for overlaps', () => {
    const slot = makeSlot({ id: 'slot_2', doctorId: 'doc_2' });
    const existing = [makeBooking({ status: 'cancelled' })];
    const result = validateBooking(slot, existing, NOW);
    expect(result).toEqual({ allowed: true });
  });
});

describe('isSlotExpired', () => {
  it('treats a future open slot as not expired', () => {
    expect(isSlotExpired(makeSlot(), NOW)).toBe(false);
  });

  it('treats a slot whose end time has passed as expired', () => {
    const past = makeSlot({ endTime: '2026-08-26T09:00:00.000Z' });
    expect(isSlotExpired(past, NOW)).toBe(true);
  });
});
