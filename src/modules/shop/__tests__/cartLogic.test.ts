import {
  addToCart,
  updateQuantity,
  removeFromCart,
  cartSubtotal,
  cartItemCount,
  reconcileCartWithCatalog,
} from "@/modules/shop/logic/cartLogic";
import type { Product } from "@/types";

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: "p1",
    title: "Ashwagandha Capsules",
    category: "Supplements",
    price: 299,
    mrp: 349,
    rating: 4.5,
    inStock: true,
    imageUrl: "https://example.com/p1.png",
    tags: ["immunity"],
    ...overrides,
  };
}

describe("addToCart", () => {
  it("adds a new product as a new line", () => {
    const cart = addToCart([], makeProduct());
    expect(cart).toEqual([{ productId: "p1", quantity: 1, unitPrice: 299 }]);
  });

  it("increments quantity if the product is already in the cart", () => {
    const cart = addToCart([{ productId: "p1", quantity: 2, unitPrice: 299 }], makeProduct());
    expect(cart).toEqual([{ productId: "p1", quantity: 3, unitPrice: 299 }]);
  });

  it("caps quantity at the max per line", () => {
    const cart = addToCart([], makeProduct(), 999);
    expect(cart[0]!.quantity).toBe(20);
  });
});

describe("updateQuantity", () => {
  const cart = [{ productId: "p1", quantity: 2, unitPrice: 299 }];

  it("updates the quantity for the matching line", () => {
    expect(updateQuantity(cart, "p1", 5)[0]!.quantity).toBe(5);
  });

  it("removes the line if quantity is set to 0", () => {
    expect(updateQuantity(cart, "p1", 0)).toEqual([]);
  });

  it("removes the line if quantity goes negative", () => {
    expect(updateQuantity(cart, "p1", -3)).toEqual([]);
  });
});

describe("removeFromCart", () => {
  it("removes only the matching line", () => {
    const cart = [
      { productId: "p1", quantity: 1, unitPrice: 100 },
      { productId: "p2", quantity: 1, unitPrice: 200 },
    ];
    expect(removeFromCart(cart, "p1")).toEqual([{ productId: "p2", quantity: 1, unitPrice: 200 }]);
  });
});

describe("totals", () => {
  const cart = [
    { productId: "p1", quantity: 2, unitPrice: 100 },
    { productId: "p2", quantity: 3, unitPrice: 50 },
  ];

  it("computes subtotal across all lines", () => {
    expect(cartSubtotal(cart)).toBe(2 * 100 + 3 * 50);
  });

  it("computes total item count across all lines", () => {
    expect(cartItemCount(cart)).toBe(5);
  });
});

describe("reconcileCartWithCatalog", () => {
  it("drops lines for products no longer in the catalog", () => {
    const cart = [{ productId: "missing", quantity: 1, unitPrice: 100 }];
    const { cart: cleaned, notices } = reconcileCartWithCatalog(cart, new Map());
    expect(cleaned).toEqual([]);
    expect(notices).toHaveLength(1);
  });

  it("drops lines for out-of-stock products", () => {
    const product = makeProduct({ inStock: false });
    const cart = [{ productId: "p1", quantity: 1, unitPrice: 299 }];
    const { cart: cleaned, notices } = reconcileCartWithCatalog(cart, new Map([["p1", product]]));
    expect(cleaned).toEqual([]);
    expect(notices[0]).toContain("out of stock");
  });

  it("updates the unit price when it changed and keeps the line", () => {
    const product = makeProduct({ price: 199 });
    const cart = [{ productId: "p1", quantity: 2, unitPrice: 299 }];
    const { cart: cleaned, notices } = reconcileCartWithCatalog(cart, new Map([["p1", product]]));
    expect(cleaned).toEqual([{ productId: "p1", quantity: 2, unitPrice: 199 }]);
    expect(notices[0]).toContain("price");
  });

  it("keeps unchanged lines as-is and reports no notices", () => {
    const product = makeProduct();
    const cart = [{ productId: "p1", quantity: 2, unitPrice: 299 }];
    const { cart: cleaned, notices } = reconcileCartWithCatalog(cart, new Map([["p1", product]]));
    expect(cleaned).toEqual(cart);
    expect(notices).toHaveLength(0);
  });
});
