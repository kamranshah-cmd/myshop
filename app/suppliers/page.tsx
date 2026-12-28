"use client";

import { SuppliersView } from "@/components/PeopleViews";
import { useShop } from "@/lib/shop-provider";

export default function SuppliersPage() {
  const { db, addSupplier, updateSupplier, deleteSupplier } = useShop();
  return (
    <SuppliersView db={db} onAdd={addSupplier} onUpdate={updateSupplier} onDelete={deleteSupplier} />
  );
}
