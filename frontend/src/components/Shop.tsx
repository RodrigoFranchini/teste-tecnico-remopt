"use client";

import { useCallback, useEffect, useState } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Snackbar from "@mui/material/Snackbar";
import CloseIcon from "@mui/icons-material/Close";
import { api, getErrorMessage } from "@/lib/api";
import { formatCents } from "@/lib/money";
import { tokens } from "@/lib/theme";
import type { Order, Product } from "@/lib/types";
import {
  clearCart,
  selectCartHydrated,
  selectCartItems,
  syncWithProducts,
} from "@/store/cartSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { CartPanel } from "./CartPanel";
import { ErrorNotice, LoadError } from "./ErrorNotice";
import { PageHeader } from "./PageHeader";
import { ProductList, ProductListSkeleton } from "./ProductList";

function productsMeta(products: Product[] | null): string | undefined {
  if (!products) {
    return undefined;
  }
  const total = products.length;
  const missing = products.filter((product) => product.stock <= 0).length;
  const count = `${total} ${total === 1 ? "produto" : "produtos"}`;
  return missing > 0 ? `${count} · ${missing} em falta` : count;
}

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
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr)",
          gap: 4,
          alignItems: "start",
          "@media (min-width: 900px)": {
            gridTemplateColumns: "minmax(0, 1fr) 320px",
          },
        }}
      >
        <Box component="section" aria-labelledby="products-title">
          <PageHeader id="products-title" title="Produtos" meta={productsMeta(products)} />
          <ProductsContent
            products={products}
            error={loadError}
            onRetry={handleRetry}
          />
        </Box>
        <Box sx={{ "@media (min-width: 900px)": { position: "sticky", top: 24 } }}>
          <CartPanel
            submitting={submitting}
            error={checkoutError}
            onCheckout={handleCheckout}
            onDismissError={() => setCheckoutError(null)}
          />
        </Box>
      </Box>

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
              "&.Mui-focusVisible, &:focus-visible": {
                outlineColor: tokens.color.paper,
              },
            }}
          >
            <CloseIcon sx={{ fontSize: 18 }} />
          </IconButton>
        }
      />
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
    return <LoadError message={error} onRetry={onRetry} />;
  }

  if (!products) {
    return <ProductListSkeleton />;
  }

  return (
    <>
      {error && (
        <ErrorNotice sx={{ mb: 2 }}>
          Não foi possível atualizar os produtos: {error}
        </ErrorNotice>
      )}
      <ProductList products={products} />
    </>
  );
}
