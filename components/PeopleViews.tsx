"use client";

import { useState } from "react";
import type { Customer, ShopDB, Supplier } from "@/lib/shop";
import { customerBalance, fmtRs, supplierBalance } from "@/lib/shop";
import { Badge, btnDanger, btnGhost, btnPrimary, btnSecondary, EmptyState, Field, inputCls, Modal, SearchBar, TableWrap, tdCls, thCls } from "./ui";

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
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Customers 👥</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Gahak — naam, number aur udhaar balance</p>
        </div>
        <button onClick={openAdd} className={btnPrimary}>+ Naya Customer</button>
      </div>
      <SearchBar value={search} onChange={setSearch} placeholder="Naam ya number search karo..." />

      {filtered.length === 0 ? (
        <EmptyState title="Koi customer nahi mila" hint="'+ Naya Customer' se pehla gahak add karo." />
      ) : (
        <TableWrap>
          <thead><tr><th className={thCls}>Naam</th><th className={thCls}>Phone</th><th className={thCls}>Address</th><th className={thCls}>Udhaar Balance</th><th className={thCls}>Action</th></tr></thead>
          <tbody>
            {filtered.map((c) => {
              const bal = customerBalance(db, c.id);
              return (
                <tr key={c.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                  <td className={tdCls}><p className="font-semibold text-zinc-900 dark:text-zinc-100">{c.name}</p></td>
                  <td className={tdCls}>{c.phone ? <a href={`tel:${c.phone}`} className="text-emerald-700 hover:underline dark:text-emerald-400">{c.phone}</a> : "—"}</td>
                  <td className={tdCls}>{c.address || "—"}</td>
                  <td className={tdCls}>
                    {bal > 0 ? <Badge tone="amber">{fmtRs(bal)} lena</Badge> : bal < 0 ? <Badge tone="blue">{fmtRs(-bal)} zyada jama</Badge> : <Badge tone="green">Settled ✓</Badge>}
                  </td>
                  <td className={tdCls}>
                    <button onClick={() => onOpenKhata(c.id)} className={btnGhost}>📒 Khata</button>
                    <button onClick={() => openEdit(c)} className={btnGhost}>✏️ Edit</button>
                    <button onClick={() => setConfirmDelete(c)} className={`${btnGhost} hover:!text-red-600`}>🗑️</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      )}

      {showForm && (
        <Modal title={editing ? "Customer Edit Karo" : "Naya Customer Add Karo"} onClose={() => setShowForm(false)}
          footer={<><button onClick={() => setShowForm(false)} className={btnSecondary}>Cancel</button><button onClick={save} disabled={!form.name.trim()} className={btnPrimary}>Save Karo</button></>}>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Naam *" span2><input autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Misal: Ahmed Khan" className={inputCls} /></Field>
            <Field label="Phone Number"><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="0300-1234567" className={inputCls} /></Field>
            <Field label="Address"><input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Mohalla / Gali" className={inputCls} /></Field>
          </div>
        </Modal>
      )}
      {confirmDelete && (
        <Modal title="Customer Delete?" onClose={() => setConfirmDelete(null)}
          footer={<><button onClick={() => setConfirmDelete(null)} className={btnSecondary}>Nahi</button><button onClick={() => { onDelete(confirmDelete.id); setConfirmDelete(null); }} className={btnDanger}>Haan, Delete Karo</button></>}>
          <p className="text-sm text-zinc-600 dark:text-zinc-300"><b>{confirmDelete.name}</b> delete ho jayega. Agar iska udhaar baki hai to pehle khata clear karo.</p>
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
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Suppliers 🚚</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Jahan se saman khareedte ho — wholesale walay</p>
        </div>
        <button onClick={openAdd} className={btnPrimary}>+ Naya Supplier</button>
      </div>
      <SearchBar value={search} onChange={setSearch} placeholder="Naam, company ya number search karo..." />

      {filtered.length === 0 ? (
        <EmptyState title="Koi supplier nahi mila" hint="'+ Naya Supplier' se pehla supplier add karo." />
      ) : (
        <TableWrap>
          <thead><tr><th className={thCls}>Naam</th><th className={thCls}>Company</th><th className={thCls}>Phone</th><th className={thCls}>Dena Baki</th><th className={thCls}>Action</th></tr></thead>
          <tbody>
            {filtered.map((s) => {
              const bal = supplierBalance(db, s.id);
              return (
                <tr key={s.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                  <td className={tdCls}><p className="font-semibold text-zinc-900 dark:text-zinc-100">{s.name}</p></td>
                  <td className={tdCls}>{s.company || "—"}</td>
                  <td className={tdCls}>{s.phone ? <a href={`tel:${s.phone}`} className="text-emerald-700 hover:underline dark:text-emerald-400">{s.phone}</a> : "—"}</td>
                  <td className={tdCls}>{bal > 0 ? <Badge tone="red">{fmtRs(bal)} dena</Badge> : <Badge tone="green">Settled ✓</Badge>}</td>
                  <td className={tdCls}>
                    <button onClick={() => openEdit(s)} className={btnGhost}>✏️ Edit</button>
                    <button onClick={() => setConfirmDelete(s)} className={`${btnGhost} hover:!text-red-600`}>🗑️ Delete</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      )}

      {showForm && (
        <Modal title={editing ? "Supplier Edit Karo" : "Naya Supplier Add Karo"} onClose={() => setShowForm(false)}
          footer={<><button onClick={() => setShowForm(false)} className={btnSecondary}>Cancel</button><button onClick={save} disabled={!form.name.trim()} className={btnPrimary}>Save Karo</button></>}>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Naam *" span2><input autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Misal: Shahid Traders" className={inputCls} /></Field>
            <Field label="Company / Dukaan"><input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Wholesale naam" className={inputCls} /></Field>
            <Field label="Phone Number"><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="0300-1234567" className={inputCls} /></Field>
          </div>
        </Modal>
      )}
      {confirmDelete && (
        <Modal title="Supplier Delete?" onClose={() => setConfirmDelete(null)}
          footer={<><button onClick={() => setConfirmDelete(null)} className={btnSecondary}>Nahi</button><button onClick={() => { onDelete(confirmDelete.id); setConfirmDelete(null); }} className={btnDanger}>Haan, Delete Karo</button></>}>
          <p className="text-sm text-zinc-600 dark:text-zinc-300"><b>{confirmDelete.name}</b> delete ho jayega.</p>
        </Modal>
      )}
    </div>
  );
}
