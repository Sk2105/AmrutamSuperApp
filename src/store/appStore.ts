import { create } from "zustand";
import { getItem, setItem, STORAGE_KEYS } from "@/offline/persist";

export type ThemeMode = "light" | "dark" | "system";
export type ToastVariant = "success" | "error" | "info";

export interface ToastMessage {
  id: string;
  text: string;
  variant: ToastVariant;
}

interface AppState {
  isOnline: boolean;
  themeMode: ThemeMode;
  toasts: ToastMessage[];
  setOnline: (online: boolean) => void;
  setThemeMode: (mode: ThemeMode) => void;
  hydrateTheme: () => Promise<void>;
  showToast: (text: string, variant?: ToastVariant) => void;
  dismissToast: (id: string) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  isOnline: true,
  themeMode: "system",
  toasts: [],

  setOnline: (online) => set({ isOnline: online }),

  setThemeMode: (mode) => {
    set({ themeMode: mode });
    void setItem(STORAGE_KEYS.theme, mode);
  },

  hydrateTheme: async () => {
    const saved = await getItem<ThemeMode>(STORAGE_KEYS.theme);
    if (saved) set({ themeMode: saved });
  },

  showToast: (text, variant = "info") => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    set({ toasts: [...get().toasts, { id, text, variant }] });
    setTimeout(() => get().dismissToast(id), 3000);
  },

  dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));
