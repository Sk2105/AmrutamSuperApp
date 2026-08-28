import type { CartLine, Product } from '@/types';

const MAX_QUANTITY_PER_LINE = 20;

export function addToCart(
  cart: CartLine[],
  product: Product,
  quantity = 1,
): CartLine[] {
  const existing = cart.find(line => line.productId === product.id);
  if (existing) {
    return updateQuantity(cart, product.id, existing.quantity + quantity);
  }
  if (quantity <= 0) return cart;
  return [
    ...cart,
    {
      productId: product.id,
      quantity: clamp(quantity, 1, MAX_QUANTITY_PER_LINE),
      unitPrice: product.price,
    },
  ];
}

export function updateQuantity(
  cart: CartLine[],
  productId: string,
  quantity: number,
): CartLine[] {
  if (quantity <= 0) return removeFromCart(cart, productId);
  const clamped = clamp(quantity, 1, MAX_QUANTITY_PER_LINE);
  return cart.map(line =>
    line.productId === productId ? { ...line, quantity: clamped } : line,
  );
}

export function removeFromCart(
  cart: CartLine[],
  productId: string,
): CartLine[] {
  return cart.filter(line => line.productId !== productId);
}

export function cartSubtotal(cart: CartLine[]): number {
  return cart.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
}

export function cartItemCount(cart: CartLine[]): number {
  return cart.reduce((sum, line) => sum + line.quantity, 0);
}

export function reconcileCartWithCatalog(
  cart: CartLine[],
  catalog: Map<string, Product>,
): { cart: CartLine[]; notices: string[] } {
  const notices: string[] = [];
  const cleaned: CartLine[] = [];

  for (const line of cart) {
    const product = catalog.get(line.productId);
    if (!product) {
      notices.push(
        `An item in your cart is no longer available and was removed.`,
      );
      continue;
    }
    if (!product.inStock) {
      notices.push(
        `"${product.title}" is out of stock and was removed from your cart.`,
      );
      continue;
    }
    if (product.price !== line.unitPrice) {
      notices.push(
        `The price of "${product.title}" changed to ₹${product.price}.`,
      );
      cleaned.push({ ...line, unitPrice: product.price });
      continue;
    }
    cleaned.push(line);
  }

  return { cart: cleaned, notices };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
