import Box from "@mui/material/Box";
import { formatDateTime } from "@/lib/date";
import { formatAmount, formatCents } from "@/lib/money";
import { tokens } from "@/lib/theme";
import type { Order } from "@/lib/types";
import { PRICE_TAG_HEIGHT, PriceTag } from "./PriceTag";

const cardSx = {
  p: 2,
  bgcolor: tokens.color.paper,
  border: `1px solid ${tokens.color.line}`,
  borderRadius: tokens.radius.card,
} as const;

interface OrderCardProps {
  order: Order;
}

export function OrderCard({ order }: OrderCardProps) {
  return (
    <Box component="article" aria-labelledby={`order-${order.id}`} sx={cardSx}>
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 2,
          pb: 1.5,
          borderBottom: `1px solid ${tokens.color.line}`,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Box
            component="h2"
            id={`order-${order.id}`}
            sx={{ m: 0, fontSize: 15, fontWeight: 600, lineHeight: 1.3 }}
          >
            Pedido nº {order.id}
          </Box>
          <Box component="p" sx={{ m: 0, mt: 0.25, fontSize: 13, color: tokens.color.muted }}>
            <time dateTime={order.createdAt}>{formatDateTime(order.createdAt)}</time>
          </Box>
        </Box>
        <PriceTag cents={order.totalCents} size="md" />
      </Box>

      <Box
        component="ul"
        aria-label={`Itens do pedido ${order.id}`}
        sx={{ listStyle: "none", m: 0, p: 0 }}
      >
        {order.items.map((item) => (
          <Box
            component="li"
            key={item.productId}
            sx={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              gap: 2,
              py: 1.25,
              "& + &": { borderTop: `1px solid ${tokens.color.line}` },
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Box sx={{ fontSize: 14, fontWeight: 600, lineHeight: 1.3 }}>
                {item.productName}
              </Box>
              <Box sx={{ fontSize: 12, color: tokens.color.muted }}>
                {item.quantity} × {formatCents(item.unitPriceCents)}
              </Box>
            </Box>
            <Box sx={{ fontSize: 15, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
              {formatAmount(item.subtotalCents)}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

/** Loading placeholder shaped like an order card. */
export function OrderCardSkeleton() {
  const block = { bgcolor: tokens.color.photo, borderRadius: tokens.radius.tag };
  return (
    <Box aria-hidden="true" sx={cardSx}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          gap: 2,
          pb: 1.5,
          borderBottom: `1px solid ${tokens.color.line}`,
        }}
      >
        <Box>
          <Box sx={{ ...block, width: 110, height: 14, mt: "3px" }} />
          <Box sx={{ ...block, width: 140, height: 10, mt: 1 }} />
        </Box>
        <Box sx={{ ...block, width: 76, height: PRICE_TAG_HEIGHT.md }} />
      </Box>
      {[0, 1].map((row) => (
        <Box
          key={row}
          sx={{ display: "flex", justifyContent: "space-between", py: 1.5 }}
        >
          <Box>
            <Box sx={{ ...block, width: 150, height: 12 }} />
            <Box sx={{ ...block, width: 90, height: 10, mt: 1 }} />
          </Box>
          <Box sx={{ ...block, width: 48, height: 12 }} />
        </Box>
      ))}
    </Box>
  );
}
