import {
  API_BASE_URL,
  API_TIMEOUT_MS,
  APP_ENV,
  ENABLE_REMOTE_LOGGING,
  FEATURE_FLAG_WISHLIST,
  FEATURE_FLAG_BIOMETRIC,
  FEATURE_FLAG_REMOTE_CONFIG,
} from '@env';

interface AppConfig {
  apiBaseUrl: string;
  apiTimeoutMs: number;
  env: 'development' | 'staging' | 'production';
  enableRemoteLogging: boolean;
  featureFlags: {
    wishlist: boolean;
    biometricAuth: boolean;
    remoteConfig: boolean;
  };
}

function bool(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) return fallback;
  return value === 'true';
}

export const env: AppConfig = {
  apiBaseUrl: API_BASE_URL ?? '',
  apiTimeoutMs: Number(API_TIMEOUT_MS ?? 8000),
  env: (APP_ENV as AppConfig['env']) ?? 'development',
  enableRemoteLogging: bool(ENABLE_REMOTE_LOGGING, false),
  featureFlags: {
    wishlist: bool(FEATURE_FLAG_WISHLIST, true),
    biometricAuth: bool(FEATURE_FLAG_BIOMETRIC, true),
    remoteConfig: bool(FEATURE_FLAG_REMOTE_CONFIG, false),
  },
};
