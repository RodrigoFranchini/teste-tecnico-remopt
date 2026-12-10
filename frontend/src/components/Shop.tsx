"use client";

import { useCallback, useEffect, useState } from "react";
import Box from "@mui/material/Box";
import { api, getErrorMessage } from "@/lib/api";
import type { Product } from "@/lib/types";
import { selectCartHydrated, syncWithProducts } from "@/store/cartSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectStockVersion } from "@/store/uiSlice";
import { ErrorNotice, LoadError } from "./ErrorNotice";
import { CartPanel } from "./CartPanel";
import { OrderPlacedSnackbar } from "./OrderPlacedSnackbar";
import { PageHeader } from "./PageHeader";
import { ProductList, ProductListSkeleton } from "./ProductList";
import { useCheckout } from "./useCheckout";

function productsMeta(products: Product[] | null): string | undefined {
  if (!products) {
    return undefined;
  }
  const total = products.length;
  const missing = products.filter((product) => product.stock <= 0).length;
  const count = `${total} ${total === 1 ? "produto" : "produtos"}`;
  return missing > 0 ? `${count} · ${missing} em falta` : count;
}

/**
 * Home screen: the product list and, on desktop, the cart as a fixed column.
 * On mobile the cart is the drawer opened from the header (`CartDrawer`).
 */
export function Shop() {
  const dispatch = useAppDispatch();
  const cartHydrated = useAppSelector(selectCartHydrated);
  const stockVersion = useAppSelector(selectStockVersion);

  const [products, setProducts] = useState<Product[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const checkout = useCheckout();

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

  // Reloads on first render and whenever a checkout changed the stock.
  useEffect(() => {
    void loadProducts();
  }, [loadProducts, stockVersion]);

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
          <ProductsContent products={products} error={loadError} onRetry={handleRetry} />
        </Box>
        <Box
          sx={{
            display: "none",
            "@media (min-width: 900px)": { display: "block", position: "sticky", top: 24 },
          }}
        >
          <CartPanel
            variant="sidebar"
            submitting={checkout.submitting}
            error={checkout.error}
            onCheckout={checkout.checkout}
            onDismissError={checkout.dismissError}
          />
        </Box>
      </Box>

      <OrderPlacedSnackbar
        order={checkout.placedOrder}
        open={checkout.successOpen}
        onClose={checkout.closeSuccess}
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
