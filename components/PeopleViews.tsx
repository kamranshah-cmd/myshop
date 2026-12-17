"use client";

import { useState } from "react";
import type { Customer, ShopDB, Supplier } from "@/lib/shop";
import { customerBalance, fmtRs, supplierBalance } from "@/lib/shop";
import { Badge, btnDanger, btnGhost, btnPrimary, btnSecondary, EmptyState, Field, inputCls, Modal, SearchBar, TableWrap, tdCls, thCls } from "./ui";
import { useLang } from "@/lib/i18n";

// ---------------- Customers ----------------

export function CustomersView({
  db,
  onAdd,
  onUpdate,
  onDelete,
  onOpenKhata,
}: {
  db: ShopDB;
  onAdd: (c: Omit<Customer, "id">) => void;
  onUpdate: (id: string, c: Omit<Customer, "id">) => void;
  onDelete: (id: string) => void;
  onOpenKhata: (customerId: string) => void;
}) {
  const { t } = useLang();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Customer | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Customer | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", address: "" });

  const filtered = db.customers.filter((c) => {
    const q = search.trim().toLowerCase();
    return !q || c.name.toLowerCase().includes(q) || c.phone.includes(q);
  });

  function openAdd() { setEditing(null); setForm({ name: "", phone: "", address: "" }); setShowForm(true); }
  function openEdit(c: Customer) { setEditing(c); setForm({ name: c.name, phone: c.phone, address: c.address }); setShowForm(true); }
  function save() {
    if (!form.name.trim()) return;
    if (editing) onUpdate(editing.id, form); else onAdd(form);
    setShowForm(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">{t("cust.title")}</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{t("cust.subtitle")}</p>
        </div>
        <button onClick={openAdd} className={btnPrimary}>{t("cust.new")}</button>
      </div>
      <SearchBar value={search} onChange={setSearch} placeholder={t("cust.searchPh")} />

      {filtered.length === 0 ? (
        <EmptyState title={t("cust.emptyTitle")} hint={t("cust.emptyHint")} />
      ) : (
        <TableWrap>
          <thead><tr><th className={thCls}>{t("common.name")}</th><th className={thCls}>{t("common.phone")}</th><th className={thCls}>{t("cust.thAddress")}</th><th className={thCls}>{t("cust.thBalance")}</th><th className={thCls}>{t("common.action")}</th></tr></thead>
          <tbody>
            {filtered.map((c) => {
              const bal = customerBalance(db, c.id);
              return (
                <tr key={c.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                  <td className={tdCls}><p className="font-semibold text-zinc-900 dark:text-zinc-100">{c.name}</p></td>
                  <td className={tdCls}>{c.phone ? <a href={`tel:${c.phone}`} className="text-slate-700 hover:underline dark:text-slate-400">{c.phone}</a> : "â€”"}</td>
                  <td className={tdCls}>{c.address || "â€”"}</td>
                  <td className={tdCls}>
                    {bal > 0 ? <Badge tone="amber">{t("cust.lenaAmt", { amount: fmtRs(bal) })}</Badge> : bal < 0 ? <Badge tone="blue">{t("cust.zyadaAmt", { amount: fmtRs(-bal) })}</Badge> : <Badge tone="green">{t("cust.settled")}</Badge>}
                  </td>
                  <td className={tdCls}>
                    <button onClick={() => onOpenKhata(c.id)} className={btnGhost}>{t("cust.khataBtn")}</button>
                    <button onClick={() => openEdit(c)} className={btnGhost}>âœï¸ {t("common.edit")}</button>
                    <button onClick={() => setConfirmDelete(c)} className={`${btnGhost} hover:!text-red-600`}>ðŸ—‘ï¸</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      )}

      {showForm && (
        <Modal title={editing ? t("cust.formEdit") : t("cust.formNew")} onClose={() => setShowForm(false)}
          footer={<><button onClick={() => setShowForm(false)} className={btnSecondary}>{t("common.cancel")}</button><button onClick={save} disabled={!form.name.trim()} className={btnPrimary}>{t("common.save")}</button></>}>
          <div className="grid grid-cols-2 gap-3">
            <Field label={`${t("common.name")} *`} span2><input autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t("cust.namePh")} className={inputCls} /></Field>
            <Field label={t("common.phoneNumber")}><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="0300-1234567" className={inputCls} /></Field>
            <Field label={t("cust.thAddress")}><input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder={t("cust.addressPh")} className={inputCls} /></Field>
          </div>
        </Modal>
      )}
      {confirmDelete && (
        <Modal title={t("cust.deleteTitle")} onClose={() => setConfirmDelete(null)}
          footer={<><button onClick={() => setConfirmDelete(null)} className={btnSecondary}>{t("common.no")}</button><button onClick={() => { onDelete(confirmDelete.id); setConfirmDelete(null); }} className={btnDanger}>{t("common.yesDelete")}</button></>}>
          <p className="text-sm text-zinc-600 dark:text-zinc-300">{t("cust.deleteBody", { name: confirmDelete.name })}</p>
        </Modal>
      )}
    </div>
  );
}

// ---------------- Suppliers ----------------

export function SuppliersView({
  db,
  onAdd,
  onUpdate,
  onDelete,
}: {
  db: ShopDB;
  onAdd: (s: Omit<Supplier, "id">) => void;
  onUpdate: (id: string, s: Omit<Supplier, "id">) => void;
  onDelete: (id: string) => void;
}) {
  const { t } = useLang();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Supplier | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", company: "" });

  const filtered = db.suppliers.filter((s) => {
    const q = search.trim().toLowerCase();
    return !q || s.name.toLowerCase().includes(q) || s.company.toLowerCase().includes(q) || s.phone.includes(q);
  });

  function openAdd() { setEditing(null); setForm({ name: "", phone: "", company: "" }); setShowForm(true); }
  function openEdit(s: Supplier) { setEditing(s); setForm({ name: s.name, phone: s.phone, company: s.company }); setShowForm(true); }
  function save() {
    if (!form.name.trim()) return;
    if (editing) onUpdate(editing.id, form); else onAdd(form);
    setShowForm(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">{t("sup.title")}</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{t("sup.subtitle")}</p>
        </div>
        <button onClick={openAdd} className={btnPrimary}>{t("sup.new")}</button>
      </div>
      <SearchBar value={search} onChange={setSearch} placeholder={t("sup.searchPh")} />

      {filtered.length === 0 ? (
        <EmptyState title={t("sup.emptyTitle")} hint={t("sup.emptyHint")} />
      ) : (
        <TableWrap>
          <thead><tr><th className={thCls}>{t("common.name")}</th><th className={thCls}>{t("sup.thCompany")}</th><th className={thCls}>{t("common.phone")}</th><th className={thCls}>{t("sup.thPayable")}</th><th className={thCls}>{t("common.action")}</th></tr></thead>
          <tbody>
            {filtered.map((s) => {
              const bal = supplierBalance(db, s.id);
              return (
                <tr key={s.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                  <td className={tdCls}><p className="font-semibold text-zinc-900 dark:text-zinc-100">{s.name}</p></td>
                  <td className={tdCls}>{s.company || "â€”"}</td>
                  <td className={tdCls}>{s.phone ? <a href={`tel:${s.phone}`} className="text-slate-700 hover:underline dark:text-slate-400">{s.phone}</a> : "â€”"}</td>
                  <td className={tdCls}>{bal > 0 ? <Badge tone="red">{t("sup.denaAmt", { amount: fmtRs(bal) })}</Badge> : <Badge tone="green">{t("cust.settled")}</Badge>}</td>
                  <td className={tdCls}>
                    <button onClick={() => openEdit(s)} className={btnGhost}>âœï¸ {t("common.edit")}</button>
                    <button onClick={() => setConfirmDelete(s)} className={`${btnGhost} hover:!text-red-600`}>ðŸ—‘ï¸ {t("common.delete")}</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      )}

      {showForm && (
        <Modal title={editing ? t("sup.formEdit") : t("sup.formNew")} onClose={() => setShowForm(false)}
          footer={<><button onClick={() => setShowForm(false)} className={btnSecondary}>{t("common.cancel")}</button><button onClick={save} disabled={!form.name.trim()} className={btnPrimary}>{t("common.save")}</button></>}>
          <div className="grid grid-cols-2 gap-3">
            <Field label={`${t("common.name")} *`} span2><input autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t("sup.namePh")} className={inputCls} /></Field>
            <Field label={t("sup.company")}><input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder={t("sup.companyPh")} className={inputCls} /></Field>
            <Field label={t("common.phoneNumber")}><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="0300-1234567" className={inputCls} /></Field>
          </div>
        </Modal>
      )}
      {confirmDelete && (
        <Modal title={t("sup.deleteTitle")} onClose={() => setConfirmDelete(null)}
          footer={<><button onClick={() => setConfirmDelete(null)} className={btnSecondary}>{t("common.no")}</button><button onClick={() => { onDelete(confirmDelete.id); setConfirmDelete(null); }} className={btnDanger}>{t("common.yesDelete")}</button></>}>
          <p className="text-sm text-zinc-600 dark:text-zinc-300">{t("sup.deleteBody", { name: confirmDelete.name })}</p>
        </Modal>
      )}
    </div>
  );
}

