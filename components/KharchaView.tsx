"use client";

import { useMemo, useState } from "react";
import type { Expense, ShopDB } from "@/lib/shop";
import { EXPENSE_CATEGORIES, fmtDate, fmtRs, todayStr } from "@/lib/shop";
import { Badge, btnDanger, btnGhost, btnPrimary, btnSecondary, EmptyState, Field, inputCls, Modal, SearchBar, StatCard, TableWrap, tdCls, thCls } from "./ui";
import { expenseCategoryLabel, useLang } from "@/lib/i18n";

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
  const { t } = useLang();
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
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">{t("kh.title")}</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{t("kh.subtitle")}</p>
        </div>
        <button onClick={openAdd} className={btnPrimary}>{t("kh.new")}</button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <StatCard title={t("kh.today")} value={fmtRs(todayTotal)} accent="text-amber-600 dark:text-amber-400" />
        <StatCard title={t("kh.month")} value={fmtRs(monthTotal)} accent="text-amber-600 dark:text-amber-400" />
        <StatCard title={t("kh.kul")} value={fmtRs(kulTotal)} sub={`${db.expenses.length} ${t("dash.entries")}`} />
      </div>

      {byCategory.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {byCategory.map(([cat, amt]) => (
            <button
              key={cat}
              onClick={() => setCatFilter(catFilter === cat ? "All" : cat)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${catFilter === cat ? "bg-amber-500 text-white" : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"}`}
            >
              {expenseCategoryLabel(t, cat)}: {fmtRs(amt)}
            </button>
          ))}
          {catFilter !== "All" && (
            <button onClick={() => setCatFilter("All")} className="rounded-full bg-red-100 px-3 py-1.5 text-xs font-bold text-red-700 dark:bg-red-900/30 dark:text-red-300">
              {t("kh.filterRemove")}
            </button>
          )}
        </div>
      )}

      <SearchBar value={search} onChange={setSearch} placeholder={t("kh.searchPh")} />

      {filtered.length === 0 ? (
        <EmptyState title={t("kh.emptyTitle")} hint={t("kh.emptyHint")} />
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <th className={thCls}>{t("common.date")}</th>
              <th className={thCls}>{t("common.category")}</th>
              <th className={thCls}>{t("kh.thNote")}</th>
              <th className={thCls}>{t("common.amount")}</th>
              <th className={thCls}>{t("common.action")}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((e) => (
              <tr key={e.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                <td className={tdCls}>{fmtDate(e.date)}</td>
                <td className={tdCls}><Badge tone="amber">{expenseCategoryLabel(t, e.category)}</Badge></td>
                <td className={tdCls}>{e.note || "—"}</td>
                <td className={tdCls}><b className="text-red-500">− {fmtRs(e.amount)}</b></td>
                <td className={tdCls}>
                  <button onClick={() => openEdit(e)} className={btnGhost}>✏️ {t("common.edit")}</button>
                  <button onClick={() => setConfirmDelete(e)} className={`${btnGhost} hover:!text-red-600`}>🗑️ {t("common.delete")}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}

      {showForm && (
        <Modal
          title={editing ? t("kh.formEdit") : t("kh.formNew")}
          onClose={() => setShowForm(false)}
          footer={<><button onClick={() => setShowForm(false)} className={btnSecondary}>{t("common.cancel")}</button><button onClick={save} disabled={!(form.amount > 0)} className={btnPrimary}>{t("common.save")}</button></>}
        >
          <div className="grid grid-cols-2 gap-3">
            <Field label={t("common.date")}><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputCls} /></Field>
            <Field label={t("kh.amountLabel")}><input autoFocus type="number" min={0} value={form.amount || ""} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} placeholder="0" className={inputCls} /></Field>
            <Field label={t("common.category")} span2>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls}>
                {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{expenseCategoryLabel(t, c)}</option>)}
              </select>
            </Field>
            <Field label={t("ud.noteLabel")} span2>
              <input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder={t("kh.notePh")} className={inputCls} />
            </Field>
          </div>
        </Modal>
      )}

      {confirmDelete && (
        <Modal title={t("kh.deleteTitle")} onClose={() => setConfirmDelete(null)}
          footer={<><button onClick={() => setConfirmDelete(null)} className={btnSecondary}>{t("common.no")}</button><button onClick={() => { onDelete(confirmDelete.id); setConfirmDelete(null); }} className={btnDanger}>{t("common.yesDelete")}</button></>}>
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            {t("kh.deleteBody", { cat: expenseCategoryLabel(t, confirmDelete.category), amount: fmtRs(confirmDelete.amount), date: fmtDate(confirmDelete.date) })}
          </p>
        </Modal>
      )}
    </div>
  );
}
