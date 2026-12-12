"use client";

import { useMemo, useState } from "react";
import type { Expense, ShopDB } from "@/lib/shop";
import { EXPENSE_CATEGORIES, fmtDate, fmtRs, todayStr } from "@/lib/shop";
import { Badge, btnDanger, btnGhost, btnPrimary, btnSecondary, EmptyState, Field, inputCls, Modal, SearchBar, StatCard, TableWrap, tdCls, thCls } from "./ui";

type ExpenseInput = Omit<Expense, "id">;

export default function KharchaView({
  db,
  onAdd,
  onUpdate,
  onDelete,
}: {
  db: ShopDB;
  onAdd: (e: ExpenseInput) => void;
  onUpdate: (id: string, e: ExpenseInput) => void;
  onDelete: (id: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [editing, setEditing] = useState<Expense | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Expense | null>(null);
  const [form, setForm] = useState<ExpenseInput>({ date: todayStr(), category: "Doosra Kharcha", amount: 0, note: "" });

  const today = todayStr();
  const thisMonth = today.slice(0, 7);
  const todayTotal = db.expenses.filter((e) => e.date === today).reduce((s, e) => s + e.amount, 0);
  const monthTotal = db.expenses.filter((e) => e.date.startsWith(thisMonth)).reduce((s, e) => s + e.amount, 0);
  const kulTotal = db.expenses.reduce((s, e) => s + e.amount, 0);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    db.expenses.forEach((e) => map.set(e.category, (map.get(e.category) ?? 0) + e.amount));
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [db.expenses]);

  const filtered = [...db.expenses]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((e) => {
      const q = search.trim().toLowerCase();
      const matchQ = !q || e.note.toLowerCase().includes(q) || e.category.toLowerCase().includes(q);
      const matchC = catFilter === "All" || e.category === catFilter;
      return matchQ && matchC;
    });

  function openAdd() {
    setEditing(null);
    setForm({ date: todayStr(), category: "Doosra Kharcha", amount: 0, note: "" });
    setShowForm(true);
  }
  function openEdit(e: Expense) {
    setEditing(e);
    setForm({ date: e.date, category: e.category, amount: e.amount, note: e.note });
    setShowForm(true);
  }
  function save() {
    if (!(form.amount > 0)) return;
    if (editing) onUpdate(editing.id, form);
    else onAdd(form);
    setShowForm(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Kharcha 💸</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Dukaan ka roz ka kharcha — kirya, bijli, petrol, chai pani waghera</p>
        </div>
        <button onClick={openAdd} className={btnPrimary}>+ Naya Kharcha</button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <StatCard title="Aaj Ka Kharcha" value={fmtRs(todayTotal)} accent="text-amber-600 dark:text-amber-400" />
        <StatCard title="Is Mahine Ka" value={fmtRs(monthTotal)} accent="text-amber-600 dark:text-amber-400" />
        <StatCard title="Kul Kharcha" value={fmtRs(kulTotal)} sub={`${db.expenses.length} entries`} />
      </div>

      {byCategory.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {byCategory.map(([cat, amt]) => (
            <button
              key={cat}
              onClick={() => setCatFilter(catFilter === cat ? "All" : cat)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${catFilter === cat ? "bg-amber-500 text-white" : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"}`}
            >
              {cat}: {fmtRs(amt)}
            </button>
          ))}
          {catFilter !== "All" && (
            <button onClick={() => setCatFilter("All")} className="rounded-full bg-red-100 px-3 py-1.5 text-xs font-bold text-red-700 dark:bg-red-900/30 dark:text-red-300">
              ✕ Filter hatao
            </button>
          )}
        </div>
      )}

      <SearchBar value={search} onChange={setSearch} placeholder="Kharcha search karo (note/category)..." />

      {filtered.length === 0 ? (
        <EmptyState title="Koi kharcha record nahi mila" hint="+ Naya Kharcha par click karke aaj ka kharcha likho." />
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <th className={thCls}>Date</th>
              <th className={thCls}>Category</th>
              <th className={thCls}>Tafseel (Note)</th>
              <th className={thCls}>Raqam</th>
              <th className={thCls}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((e) => (
              <tr key={e.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                <td className={tdCls}>{fmtDate(e.date)}</td>
                <td className={tdCls}><Badge tone="amber">{e.category}</Badge></td>
                <td className={tdCls}>{e.note || "—"}</td>
                <td className={tdCls}><b className="text-red-500">− {fmtRs(e.amount)}</b></td>
                <td className={tdCls}>
                  <button onClick={() => openEdit(e)} className={btnGhost}>✏️ Edit</button>
                  <button onClick={() => setConfirmDelete(e)} className={`${btnGhost} hover:!text-red-600`}>🗑️ Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}

      {showForm && (
        <Modal
          title={editing ? "Kharcha Edit Karo" : "Naya Kharcha Likho"}
          onClose={() => setShowForm(false)}
          footer={<><button onClick={() => setShowForm(false)} className={btnSecondary}>Cancel</button><button onClick={save} disabled={!(form.amount > 0)} className={btnPrimary}>Save Karo</button></>}
        >
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date"><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputCls} /></Field>
            <Field label="Raqam (Rs.) *"><input autoFocus type="number" min={0} value={form.amount || ""} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} placeholder="0" className={inputCls} /></Field>
            <Field label="Category" span2>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls}>
                {EXPENSE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Tafseel / Note" span2>
              <input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Misal: Bijli ka bill bhara" className={inputCls} />
            </Field>
          </div>
        </Modal>
      )}

      {confirmDelete && (
        <Modal title="Kharcha Delete?" onClose={() => setConfirmDelete(null)}
          footer={<><button onClick={() => setConfirmDelete(null)} className={btnSecondary}>Nahi</button><button onClick={() => { onDelete(confirmDelete.id); setConfirmDelete(null); }} className={btnDanger}>Haan, Delete Karo</button></>}>
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            <b>{confirmDelete.category}</b> — {fmtRs(confirmDelete.amount)} ({fmtDate(confirmDelete.date)}) delete ho jayega.
          </p>
        </Modal>
      )}
    </div>
  );
}
