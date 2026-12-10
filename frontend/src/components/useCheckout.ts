"use client";

import { useState } from "react";
import { api, getErrorMessage } from "@/lib/api";
import type { Order } from "@/lib/types";
import { clearCart, selectCartItems, syncWithProducts } from "@/store/cartSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { stockChanged } from "@/store/uiSlice";

/**
 * Checkout shared by the desktop cart column and the mobile cart drawer:
 * sends only product ids and quantities, then refreshes the cart against the
 * real stock and tells the pages (via `stockChanged`) to reload their data.
 */
export function useCheckout({ onSuccess }: { onSuccess?: () => void } = {}) {
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector(selectCartItems);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [successOpen, setSuccessOpen] = useState(false);

  async function refreshCartStock() {
    try {
      dispatch(syncWithProducts(await api.getProducts()));
    } catch {
      // The product list shows load errors; the cart keeps its snapshot.
    }
  }

  async function checkout() {
    if (cartItems.length === 0 || submitting) {
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const order = await api.createOrder({
        items: cartItems.map(({ productId, quantity }) => ({ productId, quantity })),
      });
      dispatch(clearCart());
      setPlacedOrder(order);
      setSuccessOpen(true);
      onSuccess?.();
    } catch (err) {
      setError(getErrorMessage(err));
      // The cart may be out of date: bring quantities in line with the real stock.
      await refreshCartStock();
    } finally {
      dispatch(stockChanged());
      setSubmitting(false);
    }
  }

  return {
    submitting,
    error,
    dismissError: () => setError(null),
    checkout,
    placedOrder,
    successOpen,
    closeSuccess: () => setSuccessOpen(false),
  };
}
