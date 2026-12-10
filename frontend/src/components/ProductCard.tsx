"use client";

import { useState } from "react";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import { formatCents } from "@/lib/money";
import type { Product } from "@/lib/types";
import { addItem, selectCartQuantity } from "@/store/cartSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { QuantitySelector } from "./QuantitySelector";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const dispatch = useAppDispatch();
  const inCart = useAppSelector((state) => selectCartQuantity(state, product.id));
  const [quantity, setQuantity] = useState(1);

  const soldOut = product.stock <= 0;
  const remaining = Math.max(product.stock - inCart, 0);
  const canAdd = remaining > 0;
  // The remaining stock can shrink (cart changes, products refresh), so the
  // chosen quantity is clamped on render instead of synced through an effect.
  const selected = Math.min(quantity, Math.max(remaining, 1));

  function handleAdd() {
    dispatch(addItem({ product, quantity: selected }));
    setQuantity(1);
  }

  return (
    <Card
      variant="outlined"
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        opacity: soldOut ? 0.7 : 1,
      }}
    >
      <CardContent sx={{ flexGrow: 1 }}>
        <Stack
          direction="row"
          sx={{
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 1,
          }}
        >
          <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 600 }}>
            {product.name}
          </Typography>
          {soldOut && <Chip label="Esgotado" color="error" size="small" />}
        </Stack>
        <Typography variant="h6" color="primary" sx={{ mt: 1 }}>
          {formatCents(product.priceCents)}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Disponível: {product.stock}
        </Typography>
        {inCart > 0 && (
          <Typography variant="body2" color="text.secondary">
            No carrinho: {inCart}
          </Typography>
        )}
      </CardContent>

      <CardActions sx={{ px: 2, pb: 2, gap: 1, flexWrap: "wrap" }}>
        <QuantitySelector
          value={selected}
          max={Math.max(remaining, 1)}
          onChange={setQuantity}
          disabled={!canAdd}
          label={product.name}
        />
        <Button
          variant="contained"
          startIcon={<AddShoppingCartIcon />}
          onClick={handleAdd}
          disabled={!canAdd}
          sx={{ flexGrow: 1 }}
        >
          {soldOut || canAdd ? "Adicionar ao carrinho" : "Limite no carrinho"}
        </Button>
      </CardActions>
    </Card>
  );
}
