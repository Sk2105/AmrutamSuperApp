import { create } from 'zustand';
import { getItem, setItem, STORAGE_KEYS } from '@/offline/persist';
import { enqueue, registerQueueHandler } from '@/offline/queue';
import {
  validateBooking,
  REJECTION_MESSAGES,
} from '@/modules/consultation/logic/bookingRules';
import { useAppStore } from '@/store/appStore';
import type { Booking, Slot, ID } from '@/types';

interface ConsultationState {
  bookings: Booking[];
  hydrated: boolean;
  hydrate: () => Promise<void>;
  bookSlot: (slot: Slot, patientName: string) => Promise<boolean>;
  cancelBooking: (bookingId: ID) => Promise<void>;
}

const BOOKINGS_KEY = 'amrutam:bookings:v1';

async function persist(bookings: Booking[]) {
  await setItem(BOOKINGS_KEY, bookings);
}

export const useConsultationStore = create<ConsultationState>((set, get) => ({
  bookings: [],
  hydrated: false,

  hydrate: async () => {
    const bookings = await getItem<Booking[]>(BOOKINGS_KEY);
    set({ bookings: bookings ?? [], hydrated: true });
  },

  bookSlot: async (slot, patientName) => {
    const validation = validateBooking(slot, get().bookings);
    if (!validation.allowed) {
      useAppStore
        .getState()
        .showToast(REJECTION_MESSAGES[validation.reason], 'error');
      return false;
    }

    const isOnline = useAppStore.getState().isOnline;
    const booking: Booking = {
      id: `booking_${Date.now()}`,
      doctorId: slot.doctorId,
      slotId: slot.id,
      patientName,
      status: isOnline ? 'confirmed' : 'pending_sync',
      createdAt: new Date().toISOString(),
      slotStartTime: slot.startTime,
    };

    const next = [...get().bookings, booking];
    set({ bookings: next });
    await persist(next);

    if (isOnline) {
      useAppStore.getState().showToast('Consultation booked', 'success');
    } else {
      await enqueue('CREATE_BOOKING', {
        bookingId: booking.id,
        slotId: slot.id,
        doctorId: slot.doctorId,
      });
      useAppStore
        .getState()
        .showToast(
          "You're offline — booking will be confirmed once you're back online",
          'info',
        );
    }
    return true;
  },

  cancelBooking: async bookingId => {
    const next = get().bookings.map(b =>
      b.id === bookingId ? { ...b, status: 'cancelled' as const } : b,
    );
    set({ bookings: next });
    await persist(next);

    const isOnline = useAppStore.getState().isOnline;
    if (!isOnline) {
      await enqueue('CANCEL_BOOKING', { bookingId });
    }
  },
}));

registerQueueHandler('CREATE_BOOKING', async payload => {
  const { bookingId } = payload as { bookingId: ID };
  const bookings = useConsultationStore.getState().bookings;
  const next = bookings.map(b =>
    b.id === bookingId ? { ...b, status: 'confirmed' as const } : b,
  );
  useConsultationStore.setState({ bookings: next });
  await persist(next);
  useAppStore.getState().showToast('Queued booking confirmed', 'success');
});

registerQueueHandler('CANCEL_BOOKING', async _payload => {});
