"use client";

import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import { formatAmount, formatCents } from "@/lib/money";
import { tokens } from "@/lib/theme";
import {
  getItemSubtotalCents,
  removeItem,
  setQuantity,
  type CartItem,
} from "@/store/cartSlice";
import { useAppDispatch } from "@/store/hooks";
import { ProductImage } from "./ProductImage";
import { QuantitySelector } from "./QuantitySelector";

interface CartItemRowProps {
  item: CartItem;
  disabled?: boolean;
}

export function CartItemRow({ item, disabled = false }: CartItemRowProps) {
  const dispatch = useAppDispatch();

  return (
    <Box
      component="li"
      sx={{
        display: "grid",
        gridTemplateColumns: "40px minmax(0, 1fr)",
        columnGap: "10px",
        py: "12px",
        "& + &": { borderTop: `1px solid ${tokens.color.line}` },
      }}
    >
      <ProductImage
        path={item.imageUrl}
        alt={item.name}
        width={40}
        height={40}
        iconSize={18}
        sx={{ width: 40, height: 40 }}
      />

      <Box sx={{ minWidth: 0 }}>
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
          <Box
            component="p"
            sx={{ m: 0, flex: 1, minWidth: 0, fontSize: 14, fontWeight: 600, lineHeight: 1.3 }}
          >
            {item.name}
          </Box>
          <IconButton
            size="small"
            onClick={() => dispatch(removeItem(item.productId))}
            disabled={disabled}
            aria-label={`Remover ${item.name} do carrinho`}
            sx={{ p: "3px", mt: "-3px", mr: "-3px" }}
          >
            <CloseIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Box>

        <Box
          sx={{
            mt: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <QuantitySelector
            value={item.quantity}
            max={item.stock}
            onChange={(quantity) =>
              dispatch(setQuantity({ productId: item.productId, quantity }))
            }
            onRemove={() => dispatch(removeItem(item.productId))}
            disabled={disabled}
            label={item.name}
            height={30}
          />
          <Box sx={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
            <Box sx={{ fontSize: 15, fontWeight: 600, lineHeight: 1.2 }}>
              {formatAmount(getItemSubtotalCents(item))}
            </Box>
            <Box sx={{ fontSize: 12, color: tokens.color.muted, whiteSpace: "nowrap" }}>
              {item.quantity} × {formatCents(item.priceCents)}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
