"use client";

import { useMemo, useState } from "react";
import type { Product, ShopDB } from "@/lib/shop";
import { fmtRs, PRODUCT_CATEGORIES, uid } from "@/lib/shop";
import { Badge, btnDanger, btnGhost, btnPrimary, btnSecondary, EmptyState, Field, inputCls, Modal, SearchBar, TableWrap, tdCls, thCls } from "./ui";
import { productCategoryLabel, unitLabel, useLang } from "@/lib/i18n";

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
  const { t } = useLang();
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
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">{t("prod.title")}</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{t("prod.subtitle")}</p>
        </div>
        <button onClick={openAdd} className={btnPrimary}>{t("prod.new")}</button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <SearchBar value={search} onChange={setSearch} placeholder={t("prod.searchPh")} />
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className={`${inputCls} w-auto`}>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <span className="text-sm text-zinc-500 dark:text-zinc-400">{filtered.length} {t("dash.productsWord")}</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={t("prod.emptyTitle")} hint={t("prod.emptyHint")} />
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <th className={thCls}>{t("prod.thProduct")}</th>
              <th className={thCls}>{t("common.category")}</th>
              <th className={thCls}>{t("prod.thPurchase")}</th>
              <th className={thCls}>{t("prod.thSale")}</th>
              <th className={thCls}>{t("prod.thStock")}</th>
              <th className={thCls}>{t("common.action")}</th>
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
                  <td className={tdCls}><Badge>{productCategoryLabel(t, p.category)}</Badge></td>
                  <td className={tdCls}>{fmtRs(p.purchasePrice)}</td>
                  <td className={tdCls}>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">{fmtRs(p.salePrice)}</span>
                    {m > 0 && <span className="ml-1 text-xs text-emerald-600">(+{m.toFixed(0)}%)</span>}
                  </td>
                  <td className={tdCls}>
                    <Badge tone={low ? "red" : "green"}>{p.stock} {unitLabel(t, p.unit)}</Badge>
                  </td>
                  <td className={tdCls}>
                    <button onClick={() => openEdit(p)} className={btnGhost}>✏️ {t("common.edit")}</button>
                    <button onClick={() => setConfirmDelete(p)} className={`${btnGhost} hover:!text-red-600`}>🗑️ {t("common.delete")}</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      )}

      {showForm && (
        <Modal
          title={editing ? t("prod.formEdit") : t("prod.formNew")}
          onClose={() => setShowForm(false)}
          footer={
            <>
              <button onClick={() => setShowForm(false)} className={btnSecondary}>{t("common.cancel")}</button>
              <button onClick={save} className={btnPrimary} disabled={!form.name.trim()}>{t("common.save")}</button>
            </>
          }
        >
          <div className="grid grid-cols-2 gap-3">
            <Field label={`${t("common.name")} *`} span2>
              <input autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t("prod.namePh")} className={inputCls} />
            </Field>
            <Field label={t("prod.sku")}>
              <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder={t("prod.skuPh")} className={inputCls} />
            </Field>
            <Field label={t("common.category")}>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls}>
                {PRODUCT_CATEGORIES.map((c) => <option key={c} value={c}>{productCategoryLabel(t, c)}</option>)}
                {!PRODUCT_CATEGORIES.includes(form.category) && <option value={form.category}>{form.category}</option>}
              </select>
            </Field>
            <Field label={t("prod.purchasePrice")}>
              <input type="number" min={0} value={form.purchasePrice || ""} onChange={(e) => setForm({ ...form, purchasePrice: Number(e.target.value) })} placeholder="0" className={inputCls} />
            </Field>
            <Field label={t("prod.salePrice")}>
              <input type="number" min={0} value={form.salePrice || ""} onChange={(e) => setForm({ ...form, salePrice: Number(e.target.value) })} placeholder="0" className={inputCls} />
            </Field>
            <Field label={t("prod.stockNow")}>
              <input type="number" min={0} value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} className={inputCls} />
            </Field>
            <Field label={t("prod.unit")}>
              <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className={inputCls}>
                {UNITS.map((u) => <option key={u} value={u}>{unitLabel(t, u)}</option>)}
              </select>
            </Field>
            {form.purchasePrice > 0 && (
              <p className="col-span-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300">
                {t("prod.marginOn")} <b>{fmtRs(form.salePrice - form.purchasePrice)}</b> ({margin.toFixed(0)}%)
              </p>
            )}
          </div>
        </Modal>
      )}

      {confirmDelete && (
        <Modal
          title={t("prod.deleteTitle")}
          onClose={() => setConfirmDelete(null)}
          footer={
            <>
              <button onClick={() => setConfirmDelete(null)} className={btnSecondary}>{t("common.no")}</button>
              <button
                onClick={() => { onDelete(confirmDelete.id); setConfirmDelete(null); }}
                className={btnDanger}
              >
                {t("common.yesDelete")}
              </button>
            </>
          }
        >
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            {t("prod.deleteBody", { name: confirmDelete.name, sku: confirmDelete.sku })}
          </p>
        </Modal>
      )}
    </div>
  );
}
