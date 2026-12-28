"use client";

import ProductsView from "@/components/ProductsView";
import { useShop } from "@/lib/shop-provider";

export default function ProductsPage() {
  const { db, addProduct, updateProduct, deleteProduct } = useShop();
  return <ProductsView db={db} onAdd={addProduct} onUpdate={updateProduct} onDelete={deleteProduct} />;
}
