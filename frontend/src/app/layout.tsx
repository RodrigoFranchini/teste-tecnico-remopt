import type { Metadata } from "next";
import Container from "@mui/material/Container";
import { AppHeader } from "@/components/AppHeader";
import { Providers } from "@/components/Providers";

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
    <html lang="pt-BR">
      <body>
        <Providers>
          <AppHeader />
          <Container component="main" maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
            {children}
          </Container>
        </Providers>
      </body>
    </html>
  );
}
