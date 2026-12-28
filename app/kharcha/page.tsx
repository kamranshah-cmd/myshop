"use client";

import KharchaView from "@/components/KharchaView";
import { useShop } from "@/lib/shop-provider";

export default function KharchaPage() {
  const { db, addExpense, updateExpense, deleteExpense } = useShop();
  return <KharchaView db={db} onAdd={addExpense} onUpdate={updateExpense} onDelete={deleteExpense} />;
}
