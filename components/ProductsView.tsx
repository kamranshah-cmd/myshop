"use client";

import { useMemo, useState } from "react";
import type { Product, ShopDB } from "@/lib/shop";
import { fmtRs, PRODUCT_CATEGORIES, uid } from "@/lib/shop";
import { Badge, btnDanger, btnGhost, btnPrimary, btnSecondary, EmptyState, Field, inputCls, Modal, SearchBar, TableWrap, tdCls, thCls } from "./ui";

const UNITS = ["Piece", "Pack", "Kg", "Bag", "Bottle", "Liter", "Dozen", "Box"];

type ProductInput = Omit<Product, "id">;

export default function ProductsView({
  db,
  onAdd,
  onUpdate,
  onDelete,
}: {
  db: ShopDB;
  onAdd: (p: ProductInput) => void;
  onUpdate: (id: string, p: ProductInput) => void;
  onDelete: (id: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [editing, setEditing] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);

  const emptyForm: ProductInput = { name: "", sku: "", category: "Kirana", purchasePrice: 0, salePrice: 0, stock: 0, unit: "Pack" };
  const [form, setForm] = useState<ProductInput>(emptyForm);

  const categories = useMemo(() => ["All", ...Array.from(new Set(db.products.map((p) => p.category)))], [db.products]);

  const filtered = db.products.filter((p) => {
    const q = search.trim().toLowerCase();
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
    const matchC = catFilter === "All" || p.category === catFilter;
    return matchQ && matchC;
  });

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
  }
  function openEdit(p: Product) {
    setEditing(p);
    setForm({ name: p.name, sku: p.sku, category: p.category, purchasePrice: p.purchasePrice, salePrice: p.salePrice, stock: p.stock, unit: p.unit });
    setShowForm(true);
  }
  function save() {
    if (!form.name.trim()) return;
    if (editing) onUpdate(editing.id, { ...form, name: form.name.trim() });
    else onAdd({ ...form, name: form.name.trim(), sku: form.sku.trim() || `PR-${uid().slice(0, 5).toUpperCase()}` });
    setShowForm(false);
  }

  const margin = form.purchasePrice > 0 ? ((form.salePrice - form.purchasePrice) / form.purchasePrice) * 100 : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Products 📦</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Dukaan ka saara saman — stock, qeemat aur munafa</p>
        </div>
        <button onClick={openAdd} className={btnPrimary}>+ Naya Product</button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <SearchBar value={search} onChange={setSearch} placeholder="Product ya SKU search karo..." />
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className={`${inputCls} w-auto`}>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <span className="text-sm text-zinc-500 dark:text-zinc-400">{filtered.length} products</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="Koi product nahi mila" hint="Upar '+ Naya Product' par click karke pehla saman add karo." />
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <th className={thCls}>Product</th>
              <th className={thCls}>Category</th>
              <th className={thCls}>Purchase</th>
              <th className={thCls}>Sale Price</th>
              <th className={thCls}>Stock</th>
              <th className={thCls}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const m = p.purchasePrice > 0 ? ((p.salePrice - p.purchasePrice) / p.purchasePrice) * 100 : 0;
              const low = p.stock <= 5;
              return (
                <tr key={p.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                  <td className={tdCls}>
                    <p className="font-semibold text-zinc-900 dark:text-zinc-100">{p.name}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{p.sku}</p>
                  </td>
                  <td className={tdCls}><Badge>{p.category}</Badge></td>
                  <td className={tdCls}>{fmtRs(p.purchasePrice)}</td>
                  <td className={tdCls}>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">{fmtRs(p.salePrice)}</span>
                    {m > 0 && <span className="ml-1 text-xs text-emerald-600">(+{m.toFixed(0)}%)</span>}
                  </td>
                  <td className={tdCls}>
                    <Badge tone={low ? "red" : "green"}>{p.stock} {p.unit}</Badge>
                  </td>
                  <td className={tdCls}>
                    <button onClick={() => openEdit(p)} className={btnGhost}>✏️ Edit</button>
                    <button onClick={() => setConfirmDelete(p)} className={`${btnGhost} hover:!text-red-600`}>🗑️ Delete</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      )}

      {showForm && (
        <Modal
          title={editing ? "Product Edit Karo" : "Naya Product Add Karo"}
          onClose={() => setShowForm(false)}
          footer={
            <>
              <button onClick={() => setShowForm(false)} className={btnSecondary}>Cancel</button>
              <button onClick={save} className={btnPrimary} disabled={!form.name.trim()}>Save Karo</button>
            </>
          }
        >
          <div className="grid grid-cols-2 gap-3">
            <Field label="Product Ka Naam *" span2>
              <input autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Misal: Basmati Chawal 5kg" className={inputCls} />
            </Field>
            <Field label="SKU / Code">
              <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="KR-001 (khali chor do to auto)" className={inputCls} />
            </Field>
            <Field label="Category">
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls}>
                {PRODUCT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                {!PRODUCT_CATEGORIES.includes(form.category) && <option>{form.category}</option>}
              </select>
            </Field>
            <Field label="Purchase Price (Rs.)">
              <input type="number" min={0} value={form.purchasePrice || ""} onChange={(e) => setForm({ ...form, purchasePrice: Number(e.target.value) })} placeholder="0" className={inputCls} />
            </Field>
            <Field label="Sale Price (Rs.)">
              <input type="number" min={0} value={form.salePrice || ""} onChange={(e) => setForm({ ...form, salePrice: Number(e.target.value) })} placeholder="0" className={inputCls} />
            </Field>
            <Field label="Stock (maujooda)">
              <input type="number" min={0} value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} className={inputCls} />
            </Field>
            <Field label="Unit">
              <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className={inputCls}>
                {UNITS.map((u) => <option key={u}>{u}</option>)}
              </select>
            </Field>
            {form.purchasePrice > 0 && (
              <p className="col-span-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300">
                Har sale par munafa: <b>{fmtRs(form.salePrice - form.purchasePrice)}</b> ({margin.toFixed(0)}%)
              </p>
            )}
          </div>
        </Modal>
      )}

      {confirmDelete && (
        <Modal
          title="Product Delete Karo?"
          onClose={() => setConfirmDelete(null)}
          footer={
            <>
              <button onClick={() => setConfirmDelete(null)} className={btnSecondary}>Nahi</button>
              <button
                onClick={() => { onDelete(confirmDelete.id); setConfirmDelete(null); }}
                className={btnDanger}
              >
                Haan, Delete Karo
              </button>
            </>
          }
        >
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            <b>{confirmDelete.name}</b> ({confirmDelete.sku}) hamesha ke liye delete ho jayega. Purani sales par asar nahi parega.
          </p>
        </Modal>
      )}
    </div>
  );
}
