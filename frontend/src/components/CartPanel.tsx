"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import { displayText, tokens } from "@/lib/theme";
import {
  selectCartHydrated,
  selectCartItems,
  selectCartTotalCents,
} from "@/store/cartSlice";
import { useAppSelector } from "@/store/hooks";
import { CartItemRow } from "./CartItemRow";
import { ErrorNotice } from "./ErrorNotice";
import { PriceTag } from "./PriceTag";

interface CartPanelProps {
  submitting: boolean;
  error: string | null;
  onCheckout: () => void;
  onDismissError: () => void;
}

export function CartPanel({
  submitting,
  error,
  onCheckout,
  onDismissError,
}: CartPanelProps) {
  const items = useAppSelector(selectCartItems);
  const totalCents = useAppSelector(selectCartTotalCents);
  const hydrated = useAppSelector(selectCartHydrated);
  const isEmpty = items.length === 0;

  const errorNotice = error && (
    <ErrorNotice
      sx={{ mb: 1.5 }}
      action={
        <IconButton
          size="small"
          onClick={onDismissError}
          aria-label="Fechar aviso"
          sx={{
            p: "2px",
            color: tokens.color.errorText,
            "&:hover": { bgcolor: "transparent", color: tokens.color.ink },
          }}
        >
          <CloseIcon sx={{ fontSize: 16 }} />
        </IconButton>
      }
    >
      {error}
    </ErrorNotice>
  );

  return (
    <Box
      component="section"
      id="carrinho"
      aria-labelledby="cart-title"
      sx={{
        p: 2,
        bgcolor: tokens.color.paper,
        border: `1px solid ${tokens.color.ink}`,
        borderRadius: tokens.radius.card,
        scrollMarginTop: 24,
      }}
    >
      <Box
        component="h2"
        id="cart-title"
        sx={{ ...displayText, m: 0, mb: 0.5, fontSize: 24, lineHeight: 1 }}
      >
        Carrinho
      </Box>

      {isEmpty ? (
        <>
          <Box sx={{ py: 2 }}>
            {hydrated ? (
              <>
                <Box component="p" sx={{ m: 0, fontSize: 15, fontWeight: 600 }}>
                  Seu carrinho está vazio
                </Box>
                <Box component="p" sx={{ m: 0, mt: 0.5, fontSize: 13, color: tokens.color.muted }}>
                  Escolha um produto e toque em Adicionar.
                </Box>
              </>
            ) : (
              <Box component="p" sx={{ m: 0, fontSize: 13, color: tokens.color.muted }}>
                Carregando carrinho…
              </Box>
            )}
          </Box>
          {errorNotice}
        </>
      ) : (
        <>
          <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
            {items.map((item) => (
              <CartItemRow key={item.productId} item={item} disabled={submitting} />
            ))}
          </Box>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              py: 1.5,
              mb: 1.5,
              borderTop: `1px solid ${tokens.color.ink}`,
            }}
          >
            <Box component="span" sx={{ fontSize: 15, fontWeight: 600 }}>
              Total
            </Box>
            <PriceTag cents={totalCents} size="lg" />
          </Box>

          {errorNotice}

          <Button
            fullWidth
            onClick={onCheckout}
            disabled={submitting}
            sx={{
              height: 44,
              fontSize: 15,
              // While submitting it stays dark: it is busy, not unavailable.
              "&.Mui-disabled": { bgcolor: tokens.color.ink, color: tokens.color.paper },
            }}
          >
            {submitting ? "Finalizando…" : "Finalizar compra"}
          </Button>
        </>
      )}
    </Box>
  );
}
