import type { Metadata } from "next";
import { AdminProducts } from "@/components/AdminProducts";

export const metadata: Metadata = {
  title: "Gerenciar produtos | Mercado Online",
};

export default function AdminPage() {
  return <AdminProducts />;
}
