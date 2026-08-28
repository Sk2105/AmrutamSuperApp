import { logger } from '@/utils/logger';

export function reportFatal(error: Error, context?: Record<string, unknown>) {
  logger.error('Fatal error reported', {
    message: error.message,
    stack: error.stack,
    ...context,
  });
}

export function reportHandledError(
  error: unknown,
  context?: Record<string, unknown>,
) {
  const message = error instanceof Error ? error.message : String(error);
  logger.warn('Handled error reported', { message, ...context });
}

export function setUserContext(userId: string | null) {
  logger.info('Crash reporter user context updated', { userId });
}
