"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Box from "@mui/material/Box";
import { api, getErrorMessage } from "@/lib/api";
import { tokens } from "@/lib/theme";
import type { Order } from "@/lib/types";
import { useAppSelector } from "@/store/hooks";
import { selectStockVersion } from "@/store/uiSlice";
import { LoadError } from "./ErrorNotice";
import { OrderCard, OrderCardSkeleton } from "./OrderCard";
import { PageHeader } from "./PageHeader";

function ordersMeta(orders: Order[] | null): string | undefined {
  if (!orders || orders.length === 0) {
    return undefined;
  }
  return `${orders.length} ${orders.length === 1 ? "pedido" : "pedidos"}`;
}

/** Purchase history screen, newest orders first (as returned by the API). */
export function OrderHistory() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const stockVersion = useAppSelector(selectStockVersion);

  const loadOrders = useCallback(
    () =>
      api.getOrders().then(
        (data) => {
          setOrders(data);
          setError(null);
        },
        (err: unknown) => setError(getErrorMessage(err)),
      ),
    [],
  );

  // Reloads on first render and after a purchase made from the cart drawer.
  useEffect(() => {
    void loadOrders();
  }, [loadOrders, stockVersion]);

  function handleRetry() {
    setError(null);
    void loadOrders();
  }

  return (
    <Box sx={{ maxWidth: 760 }}>
      <PageHeader title="Histórico de compras" meta={ordersMeta(orders)} />
      <HistoryContent orders={orders} error={error} onRetry={handleRetry} />
    </Box>
  );
}

interface HistoryContentProps {
  orders: Order[] | null;
  error: string | null;
  onRetry: () => void;
}

function HistoryContent({ orders, error, onRetry }: HistoryContentProps) {
  if (error) {
    return <LoadError message={error} onRetry={onRetry} />;
  }

  if (orders === null) {
    return (
      <Box
        aria-busy="true"
        aria-label="Carregando histórico"
        sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
      >
        <OrderCardSkeleton />
        <OrderCardSkeleton />
      </Box>
    );
  }

  if (orders.length === 0) {
    return (
      <Box
        sx={{
          p: 3,
          border: `1px solid ${tokens.color.line}`,
          borderRadius: tokens.radius.card,
        }}
      >
        <Box component="p" sx={{ m: 0, fontSize: 15, fontWeight: 600 }}>
          Nenhuma compra ainda
        </Box>
        <Box
          component={Link}
          href="/"
          sx={{
            display: "inline-block",
            mt: 0.75,
            fontSize: 14,
            fontWeight: 600,
            color: tokens.color.ink,
            textDecorationThickness: "1px",
            textUnderlineOffset: "3px",
          }}
        >
          Ver produtos
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
      {orders.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
    </Box>
  );
}
