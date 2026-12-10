import { createSelector, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Product } from "@/lib/types";

/**
 * A cart line. `priceCents` and `stock` are snapshots of the last product list
 * seen by the screen: the price is only used for display (the backend computes
 * the real total) and the stock bounds the quantity the user can pick.
 */
export interface CartItem {
  productId: number;
  name: string;
  priceCents: number;
  quantity: number;
  stock: number;
  /** Photo path (see `Product.imageUrl`); null for carts saved before it existed. */
  imageUrl: string | null;
}

export interface CartState {
  items: Record<number, CartItem>;
  /** Becomes true once the cart was restored from localStorage (client only). */
  hydrated: boolean;
}

const initialState: CartState = {
  items: {},
  hydrated: false,
};

function clampQuantity(quantity: number, stock: number): number {
  return Math.min(Math.max(Math.trunc(quantity), 1), stock);
}

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addItem(
      state,
      action: PayloadAction<{ product: Product; quantity: number }>,
    ) {
      const { product, quantity } = action.payload;
      if (product.stock <= 0 || !Number.isFinite(quantity) || quantity < 1) {
        return;
      }
      const current = state.items[product.id]?.quantity ?? 0;
      state.items[product.id] = {
        productId: product.id,
        name: product.name,
        priceCents: product.priceCents,
        stock: product.stock,
        imageUrl: product.imageUrl ?? null,
        quantity: clampQuantity(current + quantity, product.stock),
      };
    },

    setQuantity(
      state,
      action: PayloadAction<{ productId: number; quantity: number }>,
    ) {
      const { productId, quantity } = action.payload;
      const item = state.items[productId];
      if (!item || !Number.isFinite(quantity)) {
        return;
      }
      item.quantity = clampQuantity(quantity, item.stock);
    },

    removeItem(state, action: PayloadAction<number>) {
      delete state.items[action.payload];
    },

    clearCart(state) {
      state.items = {};
    },

    /**
     * Refreshes the snapshots after the product list is fetched again: items
     * whose product disappeared or sold out are dropped and the remaining
     * quantities are clamped to the new stock.
     */
    syncWithProducts(state, action: PayloadAction<Product[]>) {
      const productsById = new Map(action.payload.map((p) => [p.id, p]));
      for (const item of Object.values(state.items)) {
        const product = productsById.get(item.productId);
        if (!product || product.stock <= 0) {
          delete state.items[item.productId];
          continue;
        }
        item.name = product.name;
        item.priceCents = product.priceCents;
        item.stock = product.stock;
        item.imageUrl = product.imageUrl ?? null;
        item.quantity = clampQuantity(item.quantity, product.stock);
      }
    },

    hydrateCart(state, action: PayloadAction<CartItem[]>) {
      state.items = {};
      for (const item of action.payload) {
        if (item.stock > 0) {
          state.items[item.productId] = {
            ...item,
            imageUrl: item.imageUrl ?? null,
            quantity: clampQuantity(item.quantity, item.stock),
          };
        }
      }
      state.hydrated = true;
    },
  },
});

export const {
  addItem,
  setQuantity,
  removeItem,
  clearCart,
  syncWithProducts,
  hydrateCart,
} = cartSlice.actions;

export const cartReducer = cartSlice.reducer;

type StateWithCart = { cart: CartState };

const selectItemsMap = (state: StateWithCart) => state.cart.items;

export const selectCartHydrated = (state: StateWithCart) => state.cart.hydrated;

export const selectCartItems = createSelector([selectItemsMap], (items) =>
  Object.values(items),
);

export const selectCartQuantity = (state: StateWithCart, productId: number) =>
  state.cart.items[productId]?.quantity ?? 0;

/** Integer subtotal of a cart line, in cents. */
export const getItemSubtotalCents = (item: CartItem) =>
  item.priceCents * item.quantity;

/** Integer total of the cart, in cents. */
export const selectCartTotalCents = createSelector([selectCartItems], (items) =>
  items.reduce((total, item) => total + getItemSubtotalCents(item), 0),
);

/** Number of units in the cart (used by the badge). */
export const selectCartCount = createSelector([selectCartItems], (items) =>
  items.reduce((count, item) => count + item.quantity, 0),
);
