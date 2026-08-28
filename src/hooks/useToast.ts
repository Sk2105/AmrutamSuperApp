import { useAppStore } from '@/store/appStore';

export function useToast() {
  const showToast = useAppStore(s => s.showToast);
  return { showToast };
}
