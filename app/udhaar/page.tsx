"use client";

import { useSearchParams } from "next/navigation";
import UdhaarView from "@/components/UdhaarView";
import { useShop } from "@/lib/shop-provider";

export default function UdhaarPage() {
  const searchParams = useSearchParams();
  const { db, addLedgerEntry } = useShop();
  return (
    <UdhaarView db={db} onAddEntry={addLedgerEntry} initialCustomerId={searchParams.get("customer") ?? undefined} />
  );
}
