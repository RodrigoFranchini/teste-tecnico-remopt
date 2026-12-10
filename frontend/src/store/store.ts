import { configureStore } from "@reduxjs/toolkit";
import { cartReducer } from "./cartSlice";

/** Creates a new store. Called once per browser session by `StoreProvider`. */
export function makeStore() {
  return configureStore({
    reducer: {
      cart: cartReducer,
    },
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
