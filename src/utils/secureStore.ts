import EncryptedStorage from 'react-native-encrypted-storage';
import { logger } from '@/utils/logger';

export async function getSecureItem(key: string): Promise<string | null> {
  try {
    return await EncryptedStorage.getItem(key);
  } catch (err) {
    logger.warn('secureStore.getItem failed', { key });
    return null;
  }
}

export async function setSecureItem(key: string, value: string): Promise<void> {
  try {
    await EncryptedStorage.setItem(key, value);
  } catch (err) {
    logger.error('secureStore.setItem failed', { key });
  }
}

export async function removeSecureItem(key: string): Promise<void> {
  try {
    await EncryptedStorage.removeItem(key);
  } catch {
    logger.error('secureStore.removeItem failed', { key });
  }
}
