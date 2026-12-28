"use client";

import { useRouter } from "next/navigation";
import { CustomersView } from "@/components/PeopleViews";
import { useShop } from "@/lib/shop-provider";

export default function CustomersPage() {
  const { db, addCustomer, updateCustomer, deleteCustomer } = useShop();
  const router = useRouter();

  return (
    <CustomersView
      db={db}
      onAdd={addCustomer}
      onUpdate={updateCustomer}
      onDelete={deleteCustomer}
      onOpenKhata={(customerId) => router.push(`/udhaar?customer=${customerId}`)}
    />
  );
}
