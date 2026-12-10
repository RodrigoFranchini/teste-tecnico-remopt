"use client";

import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import type { Product } from "@/lib/types";
import { tokens } from "@/lib/theme";
import { ProductCard, ProductCardSkeleton } from "./ProductCard";

const SKELETON_COUNT = 8;

/**
 * Responsive grid driven by the width of the products column (container
 * queries), so it adapts both to the viewport and to the cart column beside
 * it: 1 to 4 columns depending on the space available.
 * The column gap is twice the shelf bleed, so shelf segments join per row.
 */
function ProductGrid({ children, label }: { children: ReactNode; label: string }) {
  return (
    <Box sx={{ containerType: "inline-size" }}>
      <Box
        component="ul"
        aria-label={label}
        sx={{
          listStyle: "none",
          m: 0,
          p: 0,
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr)",
          columnGap: "12px",
          rowGap: "20px",
          "@container (min-width: 392px)": {
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          },
          "@container (min-width: 600px)": {
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          },
          "@container (min-width: 880px)": {
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          },
          "& > li": { minWidth: 0 },
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

interface ProductListProps {
  products: Product[];
}

export function ProductList({ products }: ProductListProps) {
  if (products.length === 0) {
    return (
      <Box component="p" sx={{ m: 0, color: tokens.color.muted }}>
        Nenhum produto cadastrado no momento.
      </Box>
    );
  }

  return (
    <ProductGrid label="Produtos">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ProductGrid>
  );
}

export function ProductListSkeleton() {
  return (
    <ProductGrid label="Carregando produtos">
      {Array.from({ length: SKELETON_COUNT }, (_, index) => (
        <li key={index}>
          <ProductCardSkeleton />
        </li>
      ))}
    </ProductGrid>
  );
}
