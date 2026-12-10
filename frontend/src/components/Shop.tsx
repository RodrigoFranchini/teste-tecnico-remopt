"use client";

import { useCallback, useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Grid from "@mui/material/Grid";
import Snackbar from "@mui/material/Snackbar";
import Typography from "@mui/material/Typography";
import { api, getErrorMessage } from "@/lib/api";
import { formatCents } from "@/lib/money";
import type { Order, Product } from "@/lib/types";
import {
  clearCart,
  selectCartHydrated,
  selectCartItems,
  syncWithProducts,
} from "@/store/cartSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { CartPanel } from "./CartPanel";
import { ProductList } from "./ProductList";

/** Home screen: product list plus cart and checkout. */
export function Shop() {
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector(selectCartItems);
  const cartHydrated = useAppSelector(selectCartHydrated);

  const [products, setProducts] = useState<Product[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [successOpen, setSuccessOpen] = useState(false);

  const loadProducts = useCallback(
    () =>
      api.getProducts().then(
        (data) => {
          setProducts(data);
          setLoadError(null);
        },
        (error: unknown) => setLoadError(getErrorMessage(error)),
      ),
    [],
  );

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  // Keep the cart's stock/price snapshots in line with the latest product list.
  useEffect(() => {
    if (products && cartHydrated) {
      dispatch(syncWithProducts(products));
    }
  }, [products, cartHydrated, dispatch]);

  async function handleRetry() {
    setLoadError(null);
    await loadProducts();
  }

  async function handleCheckout() {
    if (cartItems.length === 0 || submitting) {
      return;
    }
    setSubmitting(true);
    setCheckoutError(null);
    try {
      const order = await api.createOrder({
        items: cartItems.map(({ productId, quantity }) => ({
          productId,
          quantity,
        })),
      });
      dispatch(clearCart());
      setPlacedOrder(order);
      setSuccessOpen(true);
    } catch (error) {
      setCheckoutError(getErrorMessage(error));
    } finally {
      // Stock changed (success) or the cart is out of date (error): refresh.
      await loadProducts();
      setSubmitting(false);
    }
  }

  return (
    <>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Typography variant="h5" component="h1" sx={{ mb: 2, fontWeight: 700 }}>
            Produtos
          </Typography>
          <ProductsContent
            products={products}
            error={loadError}
            onRetry={handleRetry}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <CartPanel
            submitting={submitting}
            error={checkoutError}
            onCheckout={handleCheckout}
            onDismissError={() => setCheckoutError(null)}
          />
        </Grid>
      </Grid>

      <Snackbar
        open={successOpen}
        autoHideDuration={8000}
        onClose={(_, reason) => {
          if (reason !== "clickaway") {
            setSuccessOpen(false);
          }
        }}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setSuccessOpen(false)}
          sx={{ width: "100%" }}
        >
          {placedOrder &&
            `Compra finalizada! Pedido nº ${placedOrder.id} no total de ${formatCents(placedOrder.totalCents)}.`}
        </Alert>
      </Snackbar>
    </>
  );
}

interface ProductsContentProps {
  products: Product[] | null;
  error: string | null;
  onRetry: () => void;
}

function ProductsContent({ products, error, onRetry }: ProductsContentProps) {
  if (error && !products) {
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

  if (!products) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
        <CircularProgress aria-label="Carregando produtos" />
      </Box>
    );
  }

  return (
    <>
      {error && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          Não foi possível atualizar os produtos: {error}
        </Alert>
      )}
      <ProductList products={products} />
    </>
  );
}
