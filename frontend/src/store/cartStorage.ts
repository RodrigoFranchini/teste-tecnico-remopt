import type { CartItem } from "./cartSlice";

const STORAGE_KEY = "market:cart";

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const item = value as Record<string, unknown>;
  return (
    isPositiveInteger(item.productId) &&
    typeof item.name === "string" &&
    typeof item.priceCents === "number" &&
    Number.isInteger(item.priceCents) &&
    item.priceCents >= 0 &&
    isPositiveInteger(item.quantity) &&
    typeof item.stock === "number" &&
    Number.isInteger(item.stock)
  );
}

/**
 * Reads the saved cart. Must only run in the browser (inside an effect), so the
 * server render and the first client render match. Invalid data is ignored.
 */
export function loadCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isCartItem) : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage full or unavailable (e.g. private mode): the cart still works in memory.
  }
}
