"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { hydrateCart, selectCartItems } from "./cartSlice";
import { loadCart, saveCart } from "./cartStorage";
import { makeStore } from "./store";

/**
 * Provides the Redux store and keeps the cart in sync with localStorage.
 * The saved cart is restored in an effect (client only) to avoid hydration
 * mismatches; saving only starts after that restore.
 */
export function StoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState(makeStore);

  useEffect(() => {
    store.dispatch(hydrateCart(loadCart()));

    let lastItems = selectCartItems(store.getState());
    saveCart(lastItems);

    return store.subscribe(() => {
      const items = selectCartItems(store.getState());
      if (items !== lastItems) {
        lastItems = items;
        saveCart(items);
      }
    });
  }, [store]);

  return <Provider store={store}>{children}</Provider>;
}
