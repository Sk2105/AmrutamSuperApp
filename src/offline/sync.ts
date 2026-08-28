import NetInfo from '@react-native-community/netinfo';
import { syncQueue } from '@/offline/queue';
import { logger } from '@/utils/logger';
import { useAppStore } from '@/store/appStore';

let unsubscribe: (() => void) | null = null;
let syncing = false;

export function startAutoSync() {
  if (unsubscribe) return;

  unsubscribe = NetInfo.addEventListener(state => {
    const isOnline = Boolean(
      state.isConnected && state.isInternetReachable !== false,
    );
    useAppStore.getState().setOnline(isOnline);

    if (isOnline && !syncing) {
      void runSync();
    }
  });
}

export function stopAutoSync() {
  unsubscribe?.();
  unsubscribe = null;
}

async function runSync() {
  syncing = true;
  try {
    const { succeeded, failed } = await syncQueue();
    if (succeeded > 0) {
      useAppStore
        .getState()
        .showToast(
          `${succeeded} pending action${succeeded > 1 ? 's' : ''} synced`,
          'success',
        );
    }
    if (failed > 0) {
      useAppStore
        .getState()
        .showToast(
          `${failed} action${failed > 1 ? 's' : ''} could not be synced`,
          'error',
        );
    }
  } catch (err) {
    logger.error('Auto-sync run failed', { err: String(err) });
  } finally {
    syncing = false;
  }
}
export async function syncNow() {
  if (syncing) return;
  await runSync();
}
