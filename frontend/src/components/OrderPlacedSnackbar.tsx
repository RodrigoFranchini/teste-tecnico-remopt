"use client";

import IconButton from "@mui/material/IconButton";
import Snackbar from "@mui/material/Snackbar";
import CloseIcon from "@mui/icons-material/Close";
import { formatCents } from "@/lib/money";
import { tokens } from "@/lib/theme";
import type { Order } from "@/lib/types";

interface OrderPlacedSnackbarProps {
  order: Order | null;
  open: boolean;
  onClose: () => void;
}

/** Confirmation shown after a successful checkout. */
export function OrderPlacedSnackbar({ order, open, onClose }: OrderPlacedSnackbarProps) {
  return (
    <Snackbar
      open={open}
      autoHideDuration={8000}
      transitionDuration={0}
      onClose={(_, reason) => {
        if (reason !== "clickaway") {
          onClose();
        }
      }}
      anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      message={
        order && `Compra finalizada · Pedido nº ${order.id} · ${formatCents(order.totalCents)}`
      }
      action={
        <IconButton
          size="small"
          onClick={onClose}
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
  );
}
