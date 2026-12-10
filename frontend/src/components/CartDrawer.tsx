"use client";

import { useEffect } from "react";
import Drawer from "@mui/material/Drawer";
import useMediaQuery from "@mui/material/useMediaQuery";
import { tokens } from "@/lib/theme";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { closeCart, selectCartOpen } from "@/store/uiSlice";
import { CartPanel } from "./CartPanel";
import { OrderPlacedSnackbar } from "./OrderPlacedSnackbar";
import { useCheckout } from "./useCheckout";

/** Matches the width where the products page shows the cart as a fixed column. */
export const DESKTOP_CART_QUERY = "(min-width: 900px)";

/**
 * Mobile cart: a side drawer opened by the header button, on any page.
 * On desktop the cart is a fixed column on the products page instead.
 */
export function CartDrawer() {
  const dispatch = useAppDispatch();
  const open = useAppSelector(selectCartOpen);
  const isDesktop = useMediaQuery(DESKTOP_CART_QUERY);
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const handleClose = () => dispatch(closeCart());
  const checkout = useCheckout({ onSuccess: handleClose });

  // Growing the window past the breakpoint swaps the drawer for the fixed column.
  useEffect(() => {
    if (isDesktop && open) {
      dispatch(closeCart());
    }
  }, [isDesktop, open, dispatch]);

  return (
    <>
      <Drawer
        anchor="right"
        open={open && !isDesktop}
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
          variant="drawer"
          submitting={checkout.submitting}
          error={checkout.error}
          onCheckout={checkout.checkout}
          onDismissError={checkout.dismissError}
          onClose={handleClose}
        />
      </Drawer>

      <OrderPlacedSnackbar
        order={checkout.placedOrder}
        open={checkout.successOpen}
        onClose={checkout.closeSuccess}
      />
    </>
  );
}
