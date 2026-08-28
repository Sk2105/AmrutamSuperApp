import { getItem, setItem, STORAGE_KEYS } from '@/offline/persist';
import { logger } from '@/utils/logger';
import type { QueuedAction, QueuedActionType } from '@/types';

type Handler = (payload: unknown) => Promise<void>;

const handlers = new Map<QueuedActionType, Handler>();

export function registerQueueHandler(type: QueuedActionType, handler: Handler) {
  handlers.set(type, handler);
}

async function readQueue(): Promise<QueuedAction[]> {
  return (await getItem<QueuedAction[]>(STORAGE_KEYS.offlineQueue)) ?? [];
}

async function writeQueue(queue: QueuedAction[]): Promise<void> {
  await setItem(STORAGE_KEYS.offlineQueue, queue);
}

export async function enqueue(
  type: QueuedActionType,
  payload: unknown,
): Promise<QueuedAction> {
  const queue = await readQueue();
  const action: QueuedAction = {
    id: `${type}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    type,
    payload,
    createdAt: new Date().toISOString(),
    retryCount: 0,
    status: 'pending',
  };
  await writeQueue([...queue, action]);
  logger.info('Queued offline action', { type, id: action.id });
  return action;
}

export async function getQueue(): Promise<QueuedAction[]> {
  return readQueue();
}

const MAX_RETRIES = 3;


export async function syncQueue(): Promise<{
  succeeded: number;
  failed: number;
}> {
  const queue = await readQueue();
  let succeeded = 0;
  let failed = 0;
  const remaining: QueuedAction[] = [];

  for (const action of queue) {
    const handler = handlers.get(action.type);
    if (!handler) {
      remaining.push(action);
      continue;
    }
    try {
      await handler(action.payload);
      succeeded++;
    } catch (err) {
      const retryCount = action.retryCount + 1;
      if (retryCount >= MAX_RETRIES) {
        remaining.push({ ...action, retryCount, status: 'failed' });
        failed++;
      } else {
        remaining.push({ ...action, retryCount, status: 'pending' });
      }
      logger.warn('Queued action replay failed', { id: action.id, retryCount });
    }
  }

  await writeQueue(remaining);
  return { succeeded, failed };
}

export async function removeFromQueue(actionId: string): Promise<void> {
  const queue = await readQueue();
  await writeQueue(queue.filter(a => a.id !== actionId));
}
