"use client";

import { useState, type ReactNode } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type { Product } from "@/lib/types";
import { displayText, tokens } from "@/lib/theme";
import { addItem, selectCartQuantity } from "@/store/cartSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { PRICE_TAG_HEIGHT, PriceTag } from "./PriceTag";
import { ProductImage } from "./ProductImage";
import { QuantitySelector } from "./QuantitySelector";

/** Shelf strip under each card; half the grid's column gap on each side. */
const SHELF_BLEED = 6;
const SHELF_FACE = 9;
const SHELF_EDGE = 3;

/**
 * Fixed slots shared by every card (regular, out of stock and skeleton), so the
 * price tag sits at the same spot on every card and rows line up.
 */
export const cardSlots = {
  photo: { width: "100%", aspectRatio: "4 / 3" },
  name: {
    mt: "10px",
    fontSize: 15,
    lineHeight: 1.25,
    fontWeight: 600,
    // Exactly two lines, never one ellipsized line.
    height: "2.5em",
    overflow: "hidden",
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
  },
  price: { mt: "6px", height: 40, display: "flex", alignItems: "center" },
  stock: {
    height: 18,
    fontSize: 12,
    lineHeight: "18px",
    color: tokens.color.muted,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  actions: { mt: "8px", height: 36, display: "flex", gap: "6px" },
} as const;

/** Card outline (hairline on three sides) resting on its shelf segment. */
export function ShelfCard({ children, busy }: { children: ReactNode; busy?: boolean }) {
  return (
    <Box
      component="article"
      aria-busy={busy || undefined}
      sx={{
        position: "relative",
        height: "100%",
        boxSizing: "border-box",
        pb: `${SHELF_FACE + SHELF_EDGE}px`,
        "&::after": {
          content: '""',
          position: "absolute",
          left: -SHELF_BLEED,
          right: -SHELF_BLEED,
          bottom: 0,
          height: SHELF_FACE,
          bgcolor: tokens.color.shelf,
          borderTop: `${SHELF_EDGE}px solid ${tokens.color.shelfEdge}`,
        },
      }}
    >
      <Box
        sx={{
          height: "100%",
          boxSizing: "border-box",
          p: "10px",
          bgcolor: tokens.color.paper,
          border: `1px solid ${tokens.color.line}`,
          borderBottom: 0,
          borderRadius: `${tokens.radius.card} ${tokens.radius.card} 0 0`,
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

function stockLine(stock: number, inCart: number): string {
  if (stock <= 0) {
    return "Sem estoque no momento";
  }
  const base = stock <= 3 ? `Só ${stock} em estoque` : `${stock} em estoque`;
  return inCart > 0 ? `${base} · ${inCart} no carrinho` : base;
}

const noteSx = {
  flex: 1,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  boxSizing: "border-box",
  borderRadius: tokens.radius.control,
  fontSize: 13,
  fontWeight: 600,
} as const;

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const dispatch = useAppDispatch();
  const inCart = useAppSelector((state) => selectCartQuantity(state, product.id));
  const [quantity, setQuantity] = useState(1);

  const soldOut = product.stock <= 0;
  const remaining = Math.max(product.stock - inCart, 0);
  // The remaining stock can shrink (cart changes, products refresh), so the
  // chosen quantity is clamped on render instead of synced through an effect.
  const selected = Math.min(quantity, Math.max(remaining, 1));

  function handleAdd() {
    dispatch(addItem({ product, quantity: selected }));
    setQuantity(1);
  }

  let actions: ReactNode;
  if (soldOut) {
    actions = (
      <Box
        sx={{
          ...noteSx,
          border: `1px dashed ${tokens.color.dashed}`,
          color: tokens.color.disabled,
        }}
      >
        Indisponível
      </Box>
    );
  } else if (remaining === 0) {
    actions = (
      <Box sx={{ ...noteSx, bgcolor: tokens.color.photo, color: tokens.color.muted }}>
        Todo o estoque no carrinho
      </Box>
    );
  } else {
    actions = (
      <>
        <QuantitySelector
          value={selected}
          max={remaining}
          onChange={setQuantity}
          label={product.name}
        />
        <Button
          onClick={handleAdd}
          sx={{ flex: 1, minWidth: 0, height: 36, px: 1, fontSize: 14 }}
        >
          Adicionar
        </Button>
      </>
    );
  }

  return (
    <ShelfCard>
      <ProductImage
        path={product.imageUrl}
        alt={product.name}
        width={400}
        height={300}
        sx={[
          cardSlots.photo,
          soldOut && { filter: "grayscale(1)", opacity: 0.55 },
        ]}
      />

      <Box
        component="h2"
        title={product.name}
        sx={{
          ...cardSlots.name,
          mb: 0,
          color: soldOut ? tokens.color.disabled : tokens.color.ink,
        }}
      >
        {product.name}
      </Box>

      <Box sx={cardSlots.price}>
        {soldOut ? (
          <Box
            component="span"
            sx={{
              ...displayText,
              display: "inline-flex",
              alignItems: "center",
              boxSizing: "border-box",
              height: PRICE_TAG_HEIGHT.md,
              px: "8px",
              bgcolor: tokens.color.paper,
              border: `1px solid ${tokens.color.tagMutedBorder}`,
              borderRadius: tokens.radius.tag,
              color: tokens.color.danger,
              fontSize: 18,
              lineHeight: 1,
              letterSpacing: "0.02em",
            }}
          >
            ESGOTADO
          </Box>
        ) : (
          <PriceTag cents={product.priceCents} size="md" />
        )}
      </Box>

      <Box component="p" sx={{ ...cardSlots.stock, m: 0 }}>
        {stockLine(product.stock, inCart)}
      </Box>

      <Box sx={cardSlots.actions}>{actions}</Box>
    </ShelfCard>
  );
}

/** Loading placeholder with the exact geometry of a product card. */
export function ProductCardSkeleton() {
  const block = { bgcolor: tokens.color.photo, borderRadius: tokens.radius.tag };
  return (
    <ShelfCard busy>
      <Box sx={{ ...cardSlots.photo, ...block, borderRadius: tokens.radius.control }} />
      <Box sx={{ ...cardSlots.name, display: "flex", flexDirection: "column", gap: "4px" }}>
        <Box sx={{ ...block, height: "0.95em", width: "85%" }} />
        <Box sx={{ ...block, height: "0.95em", width: "55%" }} />
      </Box>
      <Box sx={cardSlots.price}>
        <Box sx={{ ...block, height: PRICE_TAG_HEIGHT.md, width: 76 }} />
      </Box>
      <Box sx={{ ...cardSlots.stock, display: "flex", alignItems: "center" }}>
        <Box sx={{ ...block, height: 10, width: 90 }} />
      </Box>
      <Box sx={cardSlots.actions}>
        <Box sx={{ ...block, flex: 1, borderRadius: tokens.radius.control }} />
      </Box>
    </ShelfCard>
  );
}
