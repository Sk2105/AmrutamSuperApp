import { env } from '@/config/env';

export function useFeatureFlag(flag: keyof typeof env.featureFlags): boolean {
  return env.featureFlags[flag];
}
