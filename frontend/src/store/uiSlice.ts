import { createSlice } from "@reduxjs/toolkit";

/**
 * Interface state shared between pages: whether the cart drawer is open and a
 * counter that goes up whenever a checkout changes stock or orders, so the
 * product list and the purchase history know they must reload.
 */
export interface UiState {
  cartOpen: boolean;
  stockVersion: number;
}

const initialState: UiState = {
  cartOpen: false,
  stockVersion: 0,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    openCart(state) {
      state.cartOpen = true;
    },
    closeCart(state) {
      state.cartOpen = false;
    },
    stockChanged(state) {
      state.stockVersion += 1;
    },
  },
});

export const { openCart, closeCart, stockChanged } = uiSlice.actions;
export const uiReducer = uiSlice.reducer;

export const selectCartOpen = (state: { ui: UiState }) => state.ui.cartOpen;
export const selectStockVersion = (state: { ui: UiState }) => state.ui.stockVersion;
