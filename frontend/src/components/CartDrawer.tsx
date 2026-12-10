"use client";

import { useState } from "react";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import Snackbar from "@mui/material/Snackbar";
import useMediaQuery from "@mui/material/useMediaQuery";
import CloseIcon from "@mui/icons-material/Close";
import { api, getErrorMessage } from "@/lib/api";
import { formatCents } from "@/lib/money";
import { tokens } from "@/lib/theme";
import type { Order } from "@/lib/types";
import { clearCart, selectCartItems, syncWithProducts } from "@/store/cartSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { closeCart, selectCartOpen, stockChanged } from "@/store/uiSlice";
import { CartPanel } from "./CartPanel";

/**
 * Cart as a side drawer, available on every page from the header button.
 * It owns the checkout: sends the items, then refreshes the cart against the
 * latest stock and tells the pages (via `stockChanged`) to reload their data.
 */
export function CartDrawer() {
  const dispatch = useAppDispatch();
  const open = useAppSelector(selectCartOpen);
  const cartItems = useAppSelector(selectCartItems);
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [successOpen, setSuccessOpen] = useState(false);

  function handleClose() {
    dispatch(closeCart());
  }

  async function refreshCartStock() {
    try {
      dispatch(syncWithProducts(await api.getProducts()));
    } catch {
      // The page's own product list shows load errors; the cart keeps its snapshot.
    }
  }

  async function handleCheckout() {
    if (cartItems.length === 0 || submitting) {
      return;
    }
    setSubmitting(true);
    setCheckoutError(null);
    try {
      const order = await api.createOrder({
        items: cartItems.map(({ productId, quantity }) => ({ productId, quantity })),
      });
      dispatch(clearCart());
      dispatch(closeCart());
      setPlacedOrder(order);
      setSuccessOpen(true);
    } catch (error) {
      setCheckoutError(getErrorMessage(error));
      // The cart may be out of date: bring quantities in line with the real stock.
      await refreshCartStock();
    } finally {
      dispatch(stockChanged());
      setSubmitting(false);
    }
  }

  return (
    <>
      <Drawer
        anchor="right"
        open={open}
        onClose={handleClose}
        transitionDuration={reduceMotion ? 0 : undefined}
        slotProps={{
          paper: {
            sx: {
              width: { xs: "100%", sm: 400 },
              borderLeft: `1px solid ${tokens.color.ink}`,
            },
          },
          backdrop: { sx: { bgcolor: "rgba(22, 24, 29, 0.4)" } },
        }}
      >
        <CartPanel
          submitting={submitting}
          error={checkoutError}
          onCheckout={handleCheckout}
          onDismissError={() => setCheckoutError(null)}
          onClose={handleClose}
        />
      </Drawer>

      <Snackbar
        open={successOpen}
        autoHideDuration={8000}
        transitionDuration={0}
        onClose={(_, reason) => {
          if (reason !== "clickaway") {
            setSuccessOpen(false);
          }
        }}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        message={
          placedOrder &&
          `Compra finalizada · Pedido nº ${placedOrder.id} · ${formatCents(placedOrder.totalCents)}`
        }
        action={
          <IconButton
            size="small"
            onClick={() => setSuccessOpen(false)}
            aria-label="Fechar"
            sx={{
              color: tokens.color.paper,
              "&:hover": { bgcolor: tokens.color.inkHover },
              // The ink focus ring would vanish on the dark snackbar.
              "&.Mui-focusVisible, &:focus-visible": { outlineColor: tokens.color.paper },
            }}
          >
            <CloseIcon sx={{ fontSize: 18 }} />
          </IconButton>
        }
      />
    </>
  );
}
