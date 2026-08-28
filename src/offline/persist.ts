import AsyncStorage from "@react-native-async-storage/async-storage";
import { logger } from "@/utils/logger";

export async function getItem<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch (err) {
    logger.warn("persist.getItem failed, treating as empty", { key });
    return null;
  }
}

export async function setItem<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    logger.error("persist.setItem failed", { key });
  }
}

export async function removeItem(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    console.warn("persist.removeItem failed, ignoring", { key });

  }
}

export const STORAGE_KEYS = {
  cart: "amrutam:cart:v1",
  wishlist: "amrutam:wishlist:v1",
  offlineQueue: "amrutam:offline-queue:v1",
  cachedDoctors: "amrutam:cache:doctors:v1",
  cachedProducts: "amrutam:cache:products:v1",
  cachedRecords: "amrutam:cache:records:v1",
  theme: "amrutam:theme:v1",
} as const;
