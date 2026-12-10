import { configureStore } from "@reduxjs/toolkit";
import { cartReducer } from "./cartSlice";
import { uiReducer } from "./uiSlice";

/** Creates a new store. Called once per browser session by `StoreProvider`. */
export function makeStore() {
  return configureStore({
    reducer: {
      cart: cartReducer,
      ui: uiReducer,
    },
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
