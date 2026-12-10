"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { api, getErrorMessage } from "@/lib/api";
import type { Order } from "@/lib/types";
import { OrderCard } from "./OrderCard";

/** Purchase history screen, newest orders first (as returned by the API). */
export function OrderHistory() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  function handleRetry() {
    setError(null);
    void loadOrders();
  }

  return (
    <Box>
      <Typography variant="h5" component="h1" sx={{ mb: 2, fontWeight: 700 }}>
        Histórico de compras
      </Typography>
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
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={onRetry}>
            Tentar novamente
          </Button>
        }
      >
        {error}
      </Alert>
    );
  }

  if (orders === null) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
        <CircularProgress aria-label="Carregando histórico" />
      </Box>
    );
  }

  if (orders.length === 0) {
    return (
      <Paper sx={{ p: 4, textAlign: "center" }}>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          Nenhuma compra realizada ainda.
        </Typography>
        <Button component={Link} href="/" variant="contained">
          Ver produtos
        </Button>
      </Paper>
    );
  }

  return (
    <Stack spacing={2}>
      {orders.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
    </Stack>
  );
}
