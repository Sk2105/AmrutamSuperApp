import { create } from 'zustand';
import { getItem, setItem, STORAGE_KEYS } from '@/offline/persist';
import { enqueue, registerQueueHandler } from '@/offline/queue';
import {
  addToCart,
  updateQuantity,
  removeFromCart,
  cartSubtotal,
  cartItemCount,
} from '@/modules/shop/logic/cartLogic';
import { useAppStore } from '@/store/appStore';
import type { CartLine, Product, ID } from '@/types';

interface ShopState {
  cart: CartLine[];
  wishlist: ID[];
  hydrated: boolean;
  hydrate: () => Promise<void>;
  addItem: (product: Product, quantity?: number) => void;
  updateItemQuantity: (productId: ID, quantity: number) => void;
  removeItem: (productId: ID) => void;
  toggleWishlist: (productId: ID) => void;
  subtotal: () => number;
  itemCount: () => number;
  checkout: () => Promise<void>;
}

async function persistCart(cart: CartLine[]) {
  await setItem(STORAGE_KEYS.cart, cart);
}
async function persistWishlist(wishlist: ID[]) {
  await setItem(STORAGE_KEYS.wishlist, wishlist);
}

export const useShopStore = create<ShopState>((set, get) => ({
  cart: [],
  wishlist: [],
  hydrated: false,

  hydrate: async () => {
    const [cart, wishlist] = await Promise.all([
      getItem<CartLine[]>(STORAGE_KEYS.cart),
      getItem<ID[]>(STORAGE_KEYS.wishlist),
    ]);
    set({ cart: cart ?? [], wishlist: wishlist ?? [], hydrated: true });
  },

  addItem: (product, quantity = 1) => {
    const next = addToCart(get().cart, product, quantity);
    set({ cart: next });
    void persistCart(next);
  },

  updateItemQuantity: (productId, quantity) => {
    const next = updateQuantity(get().cart, productId, quantity);
    set({ cart: next });
    void persistCart(next);
  },

  removeItem: productId => {
    const next = removeFromCart(get().cart, productId);
    set({ cart: next });
    void persistCart(next);
  },

  toggleWishlist: productId => {
    const current = get().wishlist;
    const next = current.includes(productId)
      ? current.filter(id => id !== productId)
      : [...current, productId];
    set({ wishlist: next });
    void persistWishlist(next);
  },

  subtotal: () => cartSubtotal(get().cart),
  itemCount: () => cartItemCount(get().cart),

  checkout: async () => {
    const cart = get().cart;
    if (cart.length === 0) return;
    const isOnline = useAppStore.getState().isOnline;

    if (isOnline) {
      set({ cart: [] });
      await persistCart([]);
      useAppStore.getState().showToast('Order placed', 'success');
    } else {
      await enqueue('CHECKOUT_CART', {
        lines: cart,
        queuedAt: new Date().toISOString(),
      });
      set({ cart: [] });
      await persistCart([]);
      useAppStore
        .getState()
        .showToast(
          "You're offline — order will be placed once you're back online",
          'info',
        );
    }
  },
}));

registerQueueHandler('CHECKOUT_CART', async _payload => {
  useAppStore.getState().showToast('Queued order placed', 'success');
});
