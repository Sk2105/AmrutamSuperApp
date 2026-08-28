import { useAppStore } from "@/store/appStore";

export function useNetworkStatus() {
  return useAppStore((s) => s.isOnline);
}
