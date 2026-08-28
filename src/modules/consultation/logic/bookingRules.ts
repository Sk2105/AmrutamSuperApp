import type { Booking, Slot } from '@/types';

export type BookingRejectionReason =
  | 'SLOT_NOT_FOUND'
  | 'SLOT_EXPIRED'
  | 'SLOT_ALREADY_BOOKED'
  | 'DOUBLE_BOOKING_SAME_DOCTOR'
  | 'OVERLAPPING_TIME';

export type BookingValidation =
  | { allowed: true }
  | { allowed: false; reason: BookingRejectionReason };

function overlaps(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean {
  return new Date(aStart) < new Date(bEnd) && new Date(bStart) < new Date(aEnd);
}

export function validateBooking(
  slot: Slot | undefined,
  existingBookings: Booking[],
  now: Date = new Date(),
): BookingValidation {
  if (!slot) return { allowed: false, reason: 'SLOT_NOT_FOUND' };

  if (slot.status === 'booked') {
    return { allowed: false, reason: 'SLOT_ALREADY_BOOKED' };
  }

  if (slot.status === 'expired' || new Date(slot.endTime) <= now) {
    return { allowed: false, reason: 'SLOT_EXPIRED' };
  }

  const activeBookings = existingBookings.filter(b => b.status === 'confirmed');

  const sameDoctorSameSlot = activeBookings.some(
    b => b.doctorId === slot.doctorId && b.slotId === slot.id,
  );
  if (sameDoctorSameSlot) {
    return { allowed: false, reason: 'DOUBLE_BOOKING_SAME_DOCTOR' };
  }

  const overlapping = activeBookings.some(b =>
    overlaps(
      slot.startTime,
      slot.endTime,
      b.slotStartTime,
      addMinutesIso(b.slotStartTime, 30),
    ),
  );
  if (overlapping) {
    return { allowed: false, reason: 'OVERLAPPING_TIME' };
  }

  return { allowed: true };
}

function addMinutesIso(iso: string, minutes: number): string {
  return new Date(new Date(iso).getTime() + minutes * 60000).toISOString();
}

export function isSlotExpired(slot: Slot, now: Date = new Date()): boolean {
  return slot.status === 'expired' || new Date(slot.endTime) <= now;
}


export const REJECTION_MESSAGES: Record<BookingRejectionReason, string> = {
  SLOT_NOT_FOUND: 'This slot no longer exists.',
  SLOT_EXPIRED: 'This slot has expired. Please choose another time.',
  SLOT_ALREADY_BOOKED: 'This slot was just booked by someone else.',
  DOUBLE_BOOKING_SAME_DOCTOR: "You've already booked this exact slot.",
  OVERLAPPING_TIME:
    "This overlaps with another consultation you've already booked.",
};
