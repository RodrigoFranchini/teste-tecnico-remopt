import type { Metadata } from "next";
import Container from "@mui/material/Container";
import { AppHeader } from "@/components/AppHeader";
import { CartDrawer } from "@/components/CartDrawer";
import { Providers } from "@/components/Providers";
import { archivo } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "Mercado Online",
  description: "Lista de produtos, carrinho e histórico de compras",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={archivo.variable}>
      <body>
        <Providers>
          <AppHeader />
          <Container
            component="main"
            maxWidth="lg"
            sx={{ px: { xs: 2, md: 3 }, pt: { xs: 3, md: 4 }, pb: 8 }}
          >
            {children}
          </Container>
          <CartDrawer />
        </Providers>
      </body>
    </html>
  );
}
