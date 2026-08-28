import { env } from '@/config/env';
import { logger } from '@/utils/logger';
import type { ApiError, ApiResult } from '@/types';

interface RequestOptions {
  timeoutMs?: number;
  retries?: number;
  validate?: (data: unknown) => boolean;
}

function toApiError(err: unknown): ApiError {
  if (err instanceof DOMException && err.name === 'AbortError') {
    return { code: 'TIMEOUT', message: 'Request timed out.' };
  }
  const status = (err as { status?: number } | undefined)?.status;
  if (status === 401) {
    return {
      code: 'SESSION_EXPIRED',
      message: 'Your session has expired. Please log in again.',
    };
  }
  if (status && status >= 500) {
    return {
      code: 'SERVER',
      message: 'Something went wrong on our end. Please try again.',
    };
  }
  if (err instanceof Error && /network/i.test(err.message)) {
    return {
      code: 'NETWORK',
      message: 'Check your internet connection and try again.',
    };
  }
  return { code: 'UNKNOWN', message: 'An unexpected error occurred.' };
}

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function request<T>(
  task: (signal: AbortSignal) => Promise<T>,
  options: RequestOptions = {},
): Promise<ApiResult<T>> {
  const { timeoutMs = env.apiTimeoutMs, retries = 2, validate } = options;

  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const data = await task(controller.signal);
      clearTimeout(timer);

      if (data === null || (Array.isArray(data) && data.length === 0)) {
        return { ok: true, data };
      }

      if (validate && !validate(data)) {
        return {
          ok: false,
          error: {
            code: 'INVALID_JSON',
            message: 'Received malformed data from server.',
          },
        };
      }

      return { ok: true, data };
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      const apiError = toApiError(err);
      if (
        apiError.code === 'SESSION_EXPIRED' ||
        apiError.code === 'INVALID_JSON'
      ) {
        logger.warn('Request failed (no retry)', {
          code: apiError.code,
          attempt,
        });
        return { ok: false, error: apiError };
      }

      if (attempt < retries) {
        const backoff = 300 * 2 ** attempt;
        logger.debug('Request failed, retrying', {
          attempt,
          backoff,
          code: apiError.code,
        });
        await sleep(backoff);
        continue;
      }
    }
  }

  const finalError = toApiError(lastError);
  logger.error('Request failed after retries', { code: finalError.message });
  return { ok: false, error: finalError };
}
