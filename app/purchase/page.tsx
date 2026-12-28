"use client";

import PurchaseView from "@/components/PurchaseView";
import { useShop } from "@/lib/shop-provider";

export default function PurchasePage() {
  const { db, createPurchase, deletePurchase, paySupplier } = useShop();
  return (
    <PurchaseView db={db} onCreatePurchase={createPurchase} onDeletePurchase={deletePurchase} onPaySupplier={paySupplier} />
  );
}
