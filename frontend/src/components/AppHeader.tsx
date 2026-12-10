"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import { displayText, tokens } from "@/lib/theme";
import { selectCartCount } from "@/store/cartSlice";
import { useAppSelector } from "@/store/hooks";

const NAV_LINKS = [
  { href: "/", label: "Produtos" },
  { href: "/orders", label: "Histórico" },
];

const navLinkSx = {
  display: "inline-flex",
  alignItems: "center",
  gap: "6px",
  height: 32,
  fontSize: 14,
  fontWeight: 600,
  color: tokens.color.ink,
  textDecoration: "none",
  borderBottom: "2px solid transparent",
  // Keep the text vertically centred despite the underline.
  borderTop: "2px solid transparent",
  transition: tokens.transition,
  "&:hover": { borderBottomColor: tokens.color.line },
  '&[aria-current="page"]': { borderBottomColor: tokens.color.ink },
} as const;

export function AppHeader() {
  const pathname = usePathname();
  const cartCount = useAppSelector(selectCartCount);

  return (
    <Box
      component="header"
      sx={{ bgcolor: tokens.color.paper, borderBottom: `1px solid ${tokens.color.ink}` }}
    >
      <Container
        maxWidth="lg"
        sx={{
          px: { xs: 2, md: 3 },
          height: 56,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Box
          component={Link}
          href="/"
          aria-label="Mercado Online, página inicial"
          sx={{
            ...displayText,
            fontSize: 20,
            lineHeight: 1,
            letterSpacing: "0.02em",
            color: tokens.color.ink,
            textDecoration: "none",
          }}
        >
          MERCADO
        </Box>

        <Box
          component="nav"
          aria-label="Principal"
          sx={{ display: "flex", alignItems: "center", gap: { xs: 1.75, sm: 3 } }}
        >
          {NAV_LINKS.map((link) => (
            <Box
              key={link.href}
              component={Link}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              sx={navLinkSx}
            >
              {link.label}
            </Box>
          ))}
          <Box
            component={Link}
            href="/#carrinho"
            aria-label={`Carrinho: ${cartCount} ${cartCount === 1 ? "item" : "itens"}`}
            sx={navLinkSx}
          >
            Carrinho
            <Box
              component="span"
              aria-hidden="true"
              sx={{
                minWidth: 18,
                height: 18,
                px: "5px",
                boxSizing: "border-box",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: tokens.color.ink,
                color: tokens.color.paper,
                borderRadius: tokens.radius.tag,
                fontSize: 11,
                fontWeight: 700,
                lineHeight: 1,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {cartCount > 99 ? "99+" : cartCount}
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
