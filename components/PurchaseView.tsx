"use client";

import { Fragment, useMemo, useState } from "react";
import type { LineItem, PaymentType, Purchase, PurchaseInput, ShopDB } from "@/lib/shop";
import { fmtDate, fmtRs, todayStr } from "@/lib/shop";
import { Badge, btnDanger, btnGhost, btnPrimary, btnSecondary, EmptyState, Field, inputCls, Modal, SearchBar, TableWrap, tdCls, thCls } from "./ui";

export default function PurchaseView({
  db,
  onCreatePurchase,
  onDeletePurchase,
  onPaySupplier,
}: {
  db: ShopDB;
  onCreatePurchase: (input: PurchaseInput) => Purchase;
  onDeletePurchase: (id: string) => void;
  onPaySupplier: (supplierId: string, amount: number) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Purchase | null>(null);
  const [savedMsg, setSavedMsg] = useState("");
  const [payFor, setPayFor] = useState<Purchase | null>(null);
  const [payAmount, setPayAmount] = useState("");

  const [date, setDate] = useState(todayStr());
  const [supplierId, setSupplierId] = useState<string>("");
  const [items, setItems] = useState<LineItem[]>([]);
  const [paymentType, setPaymentType] = useState<PaymentType>("Cash");
  const [paidInput, setPaidInput] = useState<string>("");

  const total = items.reduce((s, i) => s + i.qty * i.price, 0);
  const paid = paymentType === "Cash" ? total : paymentType === "Udhaar" ? 0 : Math.min(total, Number(paidInput) || 0);
  const noSupplier = !supplierId;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...db.purchases]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((p) => !q || p.invoice.toLowerCase().includes(q) || p.supplierName.toLowerCase().includes(q));
  }, [db.purchases, search]);

  function addProduct(productId: string) {
    const p = db.products.find((x) => x.id === productId);
    if (!p) return;
    setItems((prev) => {
      const ex = prev.find((i) => i.productId === productId);
      if (ex) return prev.map((i) => (i.productId === productId ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { productId: p.id, name: p.name, qty: 1, price: p.purchasePrice, purchasePrice: p.purchasePrice }];
    });
  }

  function resetForm() {
    setItems([]);
    setSupplierId("");
    setPaymentType("Cash");
    setPaidInput("");
    setDate(todayStr());
  }

  function save() {
    if (items.length === 0) return;
    if (noSupplier && paymentType !== "Cash") return;
    const pur = onCreatePurchase({
      date,
      supplierId: noSupplier ? null : supplierId,
      items,
      total,
      paid,
      paymentType,
    });
    setSavedMsg(`✅ Purchase ${pur.invoice} save — stock update ho gaya (${fmtRs(pur.total)})`);
    resetForm();
    setShowForm(false);
    setTimeout(() => setSavedMsg(""), 4000);
  }

  function doPay() {
    if (!payFor?.supplierId) return;
    const amt = Number(payAmount) || 0;
    if (amt <= 0) return;
    onPaySupplier(payFor.supplierId, amt);
    setPayFor(null);
    setPayAmount("");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Purchase 🚚</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Supplier se saman khareedo — stock auto badhega</p>
        </div>
        <button onClick={() => setShowForm((v) => !v)} className={btnPrimary}>
          {showForm ? "Form Band Karo" : "+ Nayi Purchase"}
        </button>
      </div>

      {savedMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-900/20 dark:text-emerald-300">
          {savedMsg}
        </div>
      )}

      {showForm && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Date">
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Supplier">
              <select value={supplierId} onChange={(e) => { setSupplierId(e.target.value); if (!e.target.value) setPaymentType("Cash"); }} className={inputCls}>
                <option value="">Cash Purchase (bina supplier)</option>
                {db.suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}{s.company ? ` — ${s.company}` : ""}</option>)}
              </select>
            </Field>
            <Field label="Payment">
              <div className="flex overflow-hidden rounded-lg border border-zinc-300 dark:border-zinc-700">
                {(["Cash", "Udhaar", "Partial"] as PaymentType[]).map((t) => (
                  <button
                    key={t} type="button"
                    disabled={noSupplier && t !== "Cash"}
                    onClick={() => setPaymentType(t)}
                    className={`flex-1 px-2 py-2 text-sm font-semibold transition ${paymentType === t ? "bg-emerald-600 text-white" : "bg-white text-zinc-600 hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-300"} disabled:opacity-40`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {noSupplier && <p className="mt-1 text-[11px] text-zinc-500">Udhaar khareed ke liye supplier select karo</p>}
            </Field>
          </div>

          <div className="mt-4">
            <p className="mb-2 text-xs font-bold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">Saman Add Karo (click karo)</p>
            <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-zinc-900/50">
              {db.products.length === 0 && <p className="p-2 text-sm text-zinc-500">Pehle Products mein saman add karo.</p>}
              {[...db.products].sort((a, b) => a.name.localeCompare(b.name)).map((p) => (
                <button key={p.id} type="button" onClick={() => addProduct(p.id)}
                  className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-left text-xs transition hover:border-emerald-400 hover:bg-emerald-50 dark:border-zinc-700 dark:bg-zinc-800 dark:hover:bg-emerald-900/20">
                  <span className="font-semibold text-zinc-800 dark:text-zinc-100">{p.name}</span>{" "}
                  <span className="text-zinc-500 dark:text-zinc-400">• stock {p.stock} • cost {fmtRs(p.purchasePrice)}</span>
                </button>
              ))}
            </div>
          </div>

          {items.length > 0 ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="text-left text-xs text-zinc-500 uppercase dark:text-zinc-400">
                    <th className="pb-2 pr-2 font-bold">Saman</th>
                    <th className="w-24 pb-2 pr-2 font-bold">Qty</th>
                    <th className="w-32 pb-2 pr-2 font-bold">Purchase Rate</th>
                    <th className="w-28 pb-2 pr-2 font-bold">Amount</th>
                    <th className="pb-2 font-bold" />
                  </tr>
                </thead>
                <tbody>
                  {items.map((i) => (
                    <tr key={i.productId} className="border-t border-zinc-100 dark:border-zinc-800">
                      <td className="py-2 pr-2 font-medium text-zinc-900 dark:text-zinc-100">{i.name}</td>
                      <td className="py-2 pr-2">
                        <input type="number" min={1} value={i.qty} onChange={(e) => setItems((prev) => prev.map((x) => x.productId === i.productId ? { ...x, qty: Math.max(0, Number(e.target.value)) } : x))} className={`${inputCls} !py-1.5`} />
                      </td>
                      <td className="py-2 pr-2">
                        <input type="number" min={0} value={i.price} onChange={(e) => setItems((prev) => prev.map((x) => x.productId === i.productId ? { ...x, price: Number(e.target.value) } : x))} className={`${inputCls} !py-1.5`} />
                      </td>
                      <td className="py-2 pr-2 font-semibold text-zinc-900 dark:text-zinc-100">{fmtRs(i.qty * i.price)}</td>
                      <td className="py-2"><button type="button" onClick={() => setItems((prev) => prev.filter((x) => x.productId !== i.productId))} className="text-red-500 hover:text-red-700">✕</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-1 text-xs text-zinc-500">Note: purchase rate save karne par product ki nayi cost price ban jayegi.</p>
            </div>
          ) : (
            <p className="mt-4 rounded-lg bg-zinc-50 px-3 py-3 text-sm text-zinc-500 dark:bg-zinc-800/50">Upar se product click karke purchase mein add karo.</p>
          )}

          <div className="mt-4 flex flex-col gap-4 border-t border-zinc-200 pt-4 dark:border-zinc-800 sm:flex-row sm:items-end sm:justify-between">
            <div className="w-full max-w-xs">
              {paymentType === "Partial" && (
                <Field label="Abhi Diya (Rs.)">
                  <input type="number" min={0} value={paidInput} onChange={(e) => setPaidInput(e.target.value)} placeholder="0" className={inputCls} />
                </Field>
              )}
            </div>
            <div className="text-sm sm:text-right">
              <p className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Total: {fmtRs(total)}</p>
              <p className="text-zinc-600 dark:text-zinc-300">
                {paymentType === "Cash" ? `Cash diya: ${fmtRs(total)}` : paymentType === "Udhaar" ? `Poora supplier ko dena: ${fmtRs(total)}` : `Abhi diya: ${fmtRs(paid)} • Baqi dena: ${fmtRs(total - paid)}`}
              </p>
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button onClick={() => { resetForm(); setShowForm(false); }} className={btnSecondary}>Cancel</button>
            <button onClick={save} disabled={items.length === 0 || (noSupplier && paymentType !== "Cash")} className={btnPrimary}>Purchase Save Karo ✓</button>
          </div>
        </div>
      )}

      <SearchBar value={search} onChange={setSearch} placeholder="Invoice ya supplier search karo..." />

      {filtered.length === 0 ? (
        <EmptyState title="Koi purchase record nahi mili" hint="+ Nayi Purchase par click karke pehli khareedari save karo." />
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <th className={thCls}>Invoice</th>
              <th className={thCls}>Date</th>
              <th className={thCls}>Supplier</th>
              <th className={thCls}>Total</th>
              <th className={thCls}>Diya (Paid)</th>
              <th className={thCls}>Baqi Dena</th>
              <th className={thCls}>Payment</th>
              <th className={thCls}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <Fragment key={p.id}>
                <tr className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                  <td className={tdCls}>
                    <button onClick={() => setExpanded(expanded === p.id ? null : p.id)} className="font-bold text-emerald-700 hover:underline dark:text-emerald-400">
                      {p.invoice} {expanded === p.id ? "▾" : "▸"}
                    </button>
                  </td>
                  <td className={tdCls}>{fmtDate(p.date)}</td>
                  <td className={tdCls}>{p.supplierName}</td>
                  <td className={tdCls}><b>{fmtRs(p.total)}</b></td>
                  <td className={tdCls}>{fmtRs(p.paid)}</td>
                  <td className={tdCls}>{p.total - p.paid > 0 ? <span className="font-semibold text-red-500">{fmtRs(p.total - p.paid)}</span> : "—"}</td>
                  <td className={tdCls}><Badge tone={p.paymentType === "Cash" ? "green" : p.paymentType === "Udhaar" ? "amber" : "blue"}>{p.paymentType}</Badge></td>
                  <td className={tdCls}>
                    {p.supplierId && p.total - p.paid > 0 && (
                      <button onClick={() => { setPayFor(p); setPayAmount(String(p.total - p.paid)); }} className={btnGhost}>💸 Dena Do</button>
                    )}
                    <button onClick={() => setConfirmDelete(p)} className={`${btnGhost} hover:!text-red-600`}>🗑️</button>
                  </td>
                </tr>
                {expanded === p.id && (
                  <tr>
                    <td colSpan={8} className="bg-zinc-50 px-4 py-3 dark:bg-zinc-800/30">
                      <ul className="space-y-1 text-sm text-zinc-700 dark:text-zinc-300">
                        {p.items.map((i, idx) => <li key={idx}>• {i.name} — {i.qty} × {fmtRs(i.price)} = <b>{fmtRs(i.qty * i.price)}</b></li>)}
                      </ul>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </TableWrap>
      )}

      {payFor && (
        <Modal title="Supplier Ko Dena Do" onClose={() => setPayFor(null)}
          footer={<><button onClick={() => setPayFor(null)} className={btnSecondary}>Cancel</button><button onClick={doPay} disabled={!(Number(payAmount) > 0)} className={btnPrimary}>Payment Jama Karo</button></>}>
          <div className="space-y-3">
            <p className="text-sm text-zinc-600 dark:text-zinc-300">
              <b>{payFor.supplierName}</b> ko dena baki: <b className="text-red-500">{fmtRs(payFor.total - payFor.paid)}</b> (is invoice par)
            </p>
            <Field label="Kitne Paise Diye? (Rs.)">
              <input autoFocus type="number" min={0} value={payAmount} onChange={(e) => setPayAmount(e.target.value)} className={inputCls} />
            </Field>
          </div>
        </Modal>
      )}

      {confirmDelete && (
        <Modal title="Purchase Delete Karo?" onClose={() => setConfirmDelete(null)}
          footer={<><button onClick={() => setConfirmDelete(null)} className={btnSecondary}>Nahi</button><button onClick={() => { onDeletePurchase(confirmDelete.id); setConfirmDelete(null); }} className={btnDanger}>Haan, Delete Karo</button></>}>
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            Purchase <b>{confirmDelete.invoice}</b> ({fmtRs(confirmDelete.total)}) delete ho jayegi aur stock wapas kam ho jayega.
          </p>
        </Modal>
      )}
    </div>
  );
}
