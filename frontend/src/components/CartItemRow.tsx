"use client";

import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import { formatCents } from "@/lib/money";
import {
  getItemSubtotalCents,
  removeItem,
  setQuantity,
  type CartItem,
} from "@/store/cartSlice";
import { useAppDispatch } from "@/store/hooks";
import { QuantitySelector } from "./QuantitySelector";

interface CartItemRowProps {
  item: CartItem;
  disabled?: boolean;
}

export function CartItemRow({ item, disabled = false }: CartItemRowProps) {
  const dispatch = useAppDispatch();

  return (
    <Stack spacing={1} sx={{ py: 1.5 }}>
      <Stack
        direction="row"
        sx={{ justifyContent: "space-between", alignItems: "flex-start", gap: 1 }}
      >
        <div>
          <Typography sx={{ fontWeight: 600 }}>{item.name}</Typography>
          <Typography variant="body2" color="text.secondary">
            {formatCents(item.priceCents)} cada
          </Typography>
        </div>
        <IconButton
          size="small"
          onClick={() => dispatch(removeItem(item.productId))}
          disabled={disabled}
          aria-label={`Remover ${item.name} do carrinho`}
        >
          <DeleteOutlinedIcon fontSize="small" />
        </IconButton>
      </Stack>
      <Stack
        direction="row"
        sx={{ justifyContent: "space-between", alignItems: "center" }}
      >
        <QuantitySelector
          value={item.quantity}
          max={item.stock}
          onChange={(quantity) =>
            dispatch(setQuantity({ productId: item.productId, quantity }))
          }
          disabled={disabled}
          label={item.name}
        />
        <Typography sx={{ fontWeight: 600 }}>
          {formatCents(getItemSubtotalCents(item))}
        </Typography>
      </Stack>
    </Stack>
  );
}
