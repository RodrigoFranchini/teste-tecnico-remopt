"use client";

import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ShoppingCartCheckoutIcon from "@mui/icons-material/ShoppingCartCheckout";
import { formatCents } from "@/lib/money";
import {
  selectCartHydrated,
  selectCartItems,
  selectCartTotalCents,
} from "@/store/cartSlice";
import { useAppSelector } from "@/store/hooks";
import { CartItemRow } from "./CartItemRow";

interface CartPanelProps {
  submitting: boolean;
  error: string | null;
  onCheckout: () => void;
  onDismissError: () => void;
}

export function CartPanel({
  submitting,
  error,
  onCheckout,
  onDismissError,
}: CartPanelProps) {
  const items = useAppSelector(selectCartItems);
  const totalCents = useAppSelector(selectCartTotalCents);
  const hydrated = useAppSelector(selectCartHydrated);
  const isEmpty = items.length === 0;

  return (
    <Paper
      component="section"
      id="carrinho"
      aria-labelledby="cart-title"
      sx={{ p: 2, position: { md: "sticky" }, top: { md: 88 }, scrollMarginTop: 80 }}
    >
      <Typography id="cart-title" variant="h6" component="h2">
        Carrinho
      </Typography>

      {error && (
        <Alert severity="error" onClose={onDismissError} sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}

      {isEmpty ? (
        <Typography color="text.secondary" sx={{ py: 3 }}>
          {hydrated ? "Seu carrinho está vazio." : "Carregando carrinho..."}
        </Typography>
      ) : (
        <Stack divider={<Divider flexItem />}>
          {items.map((item) => (
            <CartItemRow key={item.productId} item={item} disabled={submitting} />
          ))}
        </Stack>
      )}

      <Divider />
      <Stack
        direction="row"
        sx={{ justifyContent: "space-between", alignItems: "baseline", py: 2 }}
      >
        <Typography variant="subtitle1">Total</Typography>
        <Typography variant="h6" component="p" sx={{ fontWeight: 700 }}>
          {formatCents(totalCents)}
        </Typography>
      </Stack>

      <Button
        fullWidth
        size="large"
        variant="contained"
        onClick={onCheckout}
        disabled={isEmpty || submitting}
        startIcon={
          submitting ? (
            <CircularProgress size={20} color="inherit" />
          ) : (
            <ShoppingCartCheckoutIcon />
          )
        }
      >
        {submitting ? "Finalizando..." : "Finalizar compra"}
      </Button>
    </Paper>
  );
}
