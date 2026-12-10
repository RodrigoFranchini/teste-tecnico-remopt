"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AppBar from "@mui/material/AppBar";
import Badge from "@mui/material/Badge";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import IconButton from "@mui/material/IconButton";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import StorefrontIcon from "@mui/icons-material/Storefront";
import { selectCartCount } from "@/store/cartSlice";
import { useAppSelector } from "@/store/hooks";

const NAV_LINKS = [
  { href: "/", label: "Produtos", icon: <StorefrontIcon /> },
  { href: "/orders", label: "Histórico de compras", icon: <ReceiptLongIcon /> },
];

export function AppHeader() {
  const pathname = usePathname();
  const cartCount = useAppSelector(selectCartCount);

  return (
    <AppBar position="sticky" color="primary" elevation={1}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ gap: 1, flexWrap: "wrap" }}>
          <Typography
            component={Link}
            href="/"
            variant="h6"
            sx={{
              color: "inherit",
              textDecoration: "none",
              fontWeight: 700,
              mr: 2,
            }}
          >
            Mercado Online
          </Typography>

          <Box component="nav" sx={{ display: "flex", gap: 1, flexGrow: 1 }}>
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Button
                  key={link.href}
                  component={Link}
                  href={link.href}
                  color="inherit"
                  startIcon={link.icon}
                  aria-current={active ? "page" : undefined}
                  sx={{
                    bgcolor: active ? "rgba(255, 255, 255, 0.16)" : undefined,
                  }}
                >
                  {link.label}
                </Button>
              );
            })}
          </Box>

          <IconButton
            component={Link}
            href="/#carrinho"
            color="inherit"
            aria-label={`Ver carrinho: ${cartCount} ${cartCount === 1 ? "item" : "itens"}`}
          >
            <Badge badgeContent={cartCount} color="secondary" max={99}>
              <ShoppingCartIcon />
            </Badge>
          </IconButton>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
