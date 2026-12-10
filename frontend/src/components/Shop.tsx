"use client";

import { useCallback, useEffect, useState } from "react";
import Box from "@mui/material/Box";
import { api, getErrorMessage } from "@/lib/api";
import type { Product } from "@/lib/types";
import { selectCartHydrated, syncWithProducts } from "@/store/cartSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectStockVersion } from "@/store/uiSlice";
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

/** Home screen: the product list. The cart and checkout live in `CartDrawer`. */
export function Shop() {
  const dispatch = useAppDispatch();
  const cartHydrated = useAppSelector(selectCartHydrated);
  const stockVersion = useAppSelector(selectStockVersion);

  const [products, setProducts] = useState<Product[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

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
    <Box component="section" aria-labelledby="products-title">
      <PageHeader id="products-title" title="Produtos" meta={productsMeta(products)} />
      <ProductsContent products={products} error={loadError} onRetry={handleRetry} />
    </Box>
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
