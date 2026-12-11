"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { api, getErrorMessage } from "@/lib/api";
import { tokens } from "@/lib/theme";
import type { Product } from "@/lib/types";
import { selectCartHydrated, syncWithProducts } from "@/store/cartSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectStockVersion } from "@/store/uiSlice";
import { ErrorNotice, LoadError } from "./ErrorNotice";
import { CartPanel } from "./CartPanel";
import { OrderPlacedSnackbar } from "./OrderPlacedSnackbar";
import { PageHeader } from "./PageHeader";
import { ProductList, ProductListSkeleton } from "./ProductList";
import { SearchField } from "./SearchField";
import { useDebouncedValue } from "./useDebouncedValue";
import { useCheckout } from "./useCheckout";

const SEARCH_DELAY_MS = 300;

function productsMeta(products: Product[] | null, search: string): string | undefined {
  if (!products) {
    return undefined;
  }
  const total = products.length;
  if (search) {
    return `${total} ${total === 1 ? "resultado" : "resultados"}`;
  }
  const missing = products.filter((product) => product.stock <= 0).length;
  const count = `${total} ${total === 1 ? "produto" : "produtos"}`;
  return missing > 0 ? `${count} · ${missing} ${missing === 1 ? "esgotado" : "esgotados"}` : count;
}

/**
 * Home screen: the product list and, on desktop, the cart as a fixed column.
 * On mobile the cart is the drawer opened from the header (`CartDrawer`).
 */
export function Shop() {
  const dispatch = useAppDispatch();
  const cartHydrated = useAppSelector(selectCartHydrated);
  const stockVersion = useAppSelector(selectStockVersion);

  const [query, setQuery] = useState("");
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY_MS);
  // The list shown and the search it answers, kept together.
  const [result, setResult] = useState<{ search: string; products: Product[] } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const latestRequest = useRef(0);
  const checkout = useCheckout();
  const products = result?.products ?? null;

  const loadProducts = useCallback((searchText: string) => {
    // Typing fast fires several requests: only the latest one may update the screen.
    const requestId = ++latestRequest.current;
    return api.getProducts(searchText || undefined).then(
      (data) => {
        if (requestId === latestRequest.current) {
          setResult({ search: searchText, products: data });
          setLoadError(null);
        }
      },
      (error: unknown) => {
        if (requestId === latestRequest.current) {
          setLoadError(getErrorMessage(error));
        }
      },
    );
  }, []);

  // Reloads on first render, when the search changes and after a checkout.
  useEffect(() => {
    void loadProducts(search);
  }, [loadProducts, search, stockVersion]);

  // Keep the cart's stock/price snapshots in line with the latest product list.
  // Only the full list counts: a filtered one would drop the items it leaves out.
  useEffect(() => {
    if (result && result.search === "" && cartHydrated) {
      dispatch(syncWithProducts(result.products));
    }
  }, [result, cartHydrated, dispatch]);

  async function handleRetry() {
    setLoadError(null);
    await loadProducts(search);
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
          <PageHeader
            id="products-title"
            title="Produtos"
            meta={productsMeta(products, result?.search ?? "")}
          />
          <SearchField value={query} onChange={setQuery} />
          <ProductsContent
            products={products}
            search={result?.search ?? ""}
            error={loadError}
            onRetry={handleRetry}
            onClearSearch={() => setQuery("")}
          />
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
  /** The search the current list answers ("" = all products). */
  search: string;
  error: string | null;
  onRetry: () => void;
  onClearSearch: () => void;
}

function ProductsContent({ products, search, error, onRetry, onClearSearch }: ProductsContentProps) {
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
      {search && products.length === 0 ? (
        <NoSearchResults search={search} onClear={onClearSearch} />
      ) : (
        <ProductList products={products} />
      )}
    </>
  );
}

function NoSearchResults({ search, onClear }: { search: string; onClear: () => void }) {
  return (
    <Box
      sx={{
        py: 5,
        px: 3,
        border: `1px dashed ${tokens.color.dashed}`,
        borderRadius: tokens.radius.card,
        textAlign: "center",
      }}
    >
      <Box component="p" sx={{ m: 0, fontSize: 16, fontWeight: 600 }}>
        Nenhum produto com “{search}”
      </Box>
      <Box component="p" sx={{ m: 0, mt: 0.5, mb: 2, fontSize: 14, color: tokens.color.muted }}>
        Confira a grafia ou busque por outro nome.
      </Box>
      <Button onClick={onClear} sx={{ px: 2.5, height: 36 }}>
        Limpar busca
      </Button>
    </Box>
  );
}
