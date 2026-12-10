import type { Metadata } from "next";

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
      <body>{children}</body>
    </html>
  );
}
