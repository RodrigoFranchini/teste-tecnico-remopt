import type { Metadata } from "next";
import { OrderHistory } from "@/components/OrderHistory";

export const metadata: Metadata = {
  title: "Histórico de compras | Mercado Online",
};

export default function OrdersPage() {
  return <OrderHistory />;
}
