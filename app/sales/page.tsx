"use client";

import SalesView from "@/components/SalesView";
import { useShop } from "@/lib/shop-provider";

export default function SalesPage() {
  const { db, createSale, deleteSale } = useShop();
  return <SalesView db={db} onCreateSale={createSale} onDeleteSale={deleteSale} />;
}
