"use client";

import { formatCents } from "@/lib/money";
import type { Order } from "@/lib/types";
import { NoticeSnackbar } from "./NoticeSnackbar";

interface OrderPlacedSnackbarProps {
  order: Order | null;
  open: boolean;
  onClose: () => void;
}

/** Confirmation shown after a successful checkout. */
export function OrderPlacedSnackbar({ order, open, onClose }: OrderPlacedSnackbarProps) {
  return (
    <NoticeSnackbar
      open={open}
      onClose={onClose}
      message={
        order && `Compra finalizada · Pedido nº ${order.id} · ${formatCents(order.totalCents)}`
      }
    />
  );
}
