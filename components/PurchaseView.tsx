"use client";

import { Fragment, useMemo, useState } from "react";
import type { LineItem, PaymentType, Purchase, PurchaseInput, ShopDB } from "@/lib/shop";
import { fmtDate, fmtRs, todayStr } from "@/lib/shop";
import { Badge, btnDanger, btnGhost, btnPrimary, btnSecondary, EmptyState, Field, inputCls, Modal, SearchBar, TableWrap, tdCls, thCls } from "./ui";
import { paymentLabel, useLang } from "@/lib/i18n";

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
  const { t } = useLang();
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
    setSavedMsg(`âœ… ${t("pur.saved", { invoice: pur.invoice, total: fmtRs(pur.total) })}`);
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
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">{t("pur.title")}</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{t("pur.subtitle")}</p>
        </div>
        <button onClick={() => setShowForm((v) => !v)} className={btnPrimary}>
          {showForm ? t("common.closeForm") : t("pur.newBtn")}
        </button>
      </div>

      {savedMsg && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 dark:border-slate-900 dark:bg-slate-900/20 dark:text-slate-300">
          {savedMsg}
        </div>
      )}

      {showForm && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label={t("common.date")}>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />
            </Field>
            <Field label={t("pur.supplier")}>
              <select value={supplierId} onChange={(e) => { setSupplierId(e.target.value); if (!e.target.value) setPaymentType("Cash"); }} className={inputCls}>
                <option value="">{t("pur.cashOpt")}</option>
                {db.suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}{s.company ? ` â€” ${s.company}` : ""}</option>)}
              </select>
            </Field>
            <Field label={t("sale.payment")}>
              <div className="flex overflow-hidden rounded-lg border border-zinc-300 dark:border-zinc-700">
                {(["Cash", "Udhaar", "Partial"] as PaymentType[]).map((pt) => (
                  <button
                    key={pt} type="button"
                    disabled={noSupplier && pt !== "Cash"}
                    onClick={() => setPaymentType(pt)}
                    className={`flex-1 px-2 py-2 text-sm font-semibold transition ${paymentType === pt ? "bg-slate-600 text-white" : "bg-white text-zinc-600 hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-300"} disabled:opacity-40`}
                  >
                    {paymentLabel(t, pt)}
                  </button>
                ))}
              </div>
              {noSupplier && <p className="mt-1 text-[11px] text-zinc-500">{t("pur.udhaarNeedSupplier")}</p>}
            </Field>
          </div>

          <div className="mt-4">
            <p className="mb-2 text-xs font-bold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">{t("sale.pickProducts")}</p>
            <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-zinc-900/50">
              {db.products.length === 0 && <p className="p-2 text-sm text-zinc-500">{t("sale.noProductsYet")}</p>}
              {[...db.products].sort((a, b) => a.name.localeCompare(b.name)).map((p) => (
                <button key={p.id} type="button" onClick={() => addProduct(p.id)}
                  className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-left text-xs transition hover:border-slate-400 hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-800 dark:hover:bg-slate-900/20">
                  <span className="font-semibold text-zinc-800 dark:text-zinc-100">{p.name}</span>{" "}
                  <span className="text-zinc-500 dark:text-zinc-400">â€¢ {t("common.stock")} {p.stock} â€¢ {t("pur.costWord")} {fmtRs(p.purchasePrice)}</span>
                </button>
              ))}
            </div>
          </div>

          {items.length > 0 ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="text-left text-xs text-zinc-500 uppercase dark:text-zinc-400">
                    <th className="pb-2 pr-2 font-bold">{t("sale.thItem")}</th>
                    <th className="w-24 pb-2 pr-2 font-bold">{t("sale.thQty")}</th>
                    <th className="w-32 pb-2 pr-2 font-bold">{t("pur.thPurchaseRate")}</th>
                    <th className="w-28 pb-2 pr-2 font-bold">{t("sale.thAmount")}</th>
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
                      <td className="py-2"><button type="button" onClick={() => setItems((prev) => prev.filter((x) => x.productId !== i.productId))} className="text-red-500 hover:text-red-700">âœ•</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-1 text-xs text-zinc-500">{t("pur.rateNote")}</p>
            </div>
          ) : (
            <p className="mt-4 rounded-lg bg-zinc-50 px-3 py-3 text-sm text-zinc-500 dark:bg-zinc-800/50">{t("pur.clickHint")}</p>
          )}

          <div className="mt-4 flex flex-col gap-4 border-t border-zinc-200 pt-4 dark:border-zinc-800 sm:flex-row sm:items-end sm:justify-between">
            <div className="w-full max-w-xs">
              {paymentType === "Partial" && (
                <Field label={t("sale.paidNow")}>
                  <input type="number" min={0} value={paidInput} onChange={(e) => setPaidInput(e.target.value)} placeholder="0" className={inputCls} />
                </Field>
              )}
            </div>
            <div className="text-sm sm:text-right">
              <p className="text-xl font-bold text-zinc-900 dark:text-zinc-50">{t("common.total")}: {fmtRs(total)}</p>
              <p className="text-zinc-600 dark:text-zinc-300">
                {paymentType === "Cash" ? t("pur.cashPaid", { total: fmtRs(total) }) : paymentType === "Udhaar" ? t("pur.fullUdhaar", { total: fmtRs(total) }) : t("pur.partialNote", { paid: fmtRs(paid), left: fmtRs(total - paid) })}
              </p>
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button onClick={() => { resetForm(); setShowForm(false); }} className={btnSecondary}>{t("common.cancel")}</button>
            <button onClick={save} disabled={items.length === 0 || (noSupplier && paymentType !== "Cash")} className={btnPrimary}>{t("pur.saveBtn")}</button>
          </div>
        </div>
      )}

      <SearchBar value={search} onChange={setSearch} placeholder={t("pur.searchPh")} />

      {filtered.length === 0 ? (
        <EmptyState title={t("pur.emptyTitle")} hint={t("pur.emptyHint")} />
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <th className={thCls}>{t("sale.thInvoice")}</th>
              <th className={thCls}>{t("common.date")}</th>
              <th className={thCls}>{t("pur.supplier")}</th>
              <th className={thCls}>{t("common.total")}</th>
              <th className={thCls}>{t("pur.thPaidGiven")}</th>
              <th className={thCls}>{t("pur.thRemainingPayable")}</th>
              <th className={thCls}>{t("sale.payment")}</th>
              <th className={thCls}>{t("common.action")}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <Fragment key={p.id}>
                <tr className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                  <td className={tdCls}>
                    <button onClick={() => setExpanded(expanded === p.id ? null : p.id)} className="font-bold text-slate-700 hover:underline dark:text-slate-400">
                      {p.invoice} {expanded === p.id ? "â–¾" : "â–¸"}
                    </button>
                  </td>
                  <td className={tdCls}>{fmtDate(p.date)}</td>
                  <td className={tdCls}>{p.supplierName}</td>
                  <td className={tdCls}><b>{fmtRs(p.total)}</b></td>
                  <td className={tdCls}>{fmtRs(p.paid)}</td>
                  <td className={tdCls}>{p.total - p.paid > 0 ? <span className="font-semibold text-red-500">{fmtRs(p.total - p.paid)}</span> : "â€”"}</td>
                  <td className={tdCls}><Badge tone={p.paymentType === "Cash" ? "green" : p.paymentType === "Udhaar" ? "amber" : "blue"}>{paymentLabel(t, p.paymentType)}</Badge></td>
                  <td className={tdCls}>
                    {p.supplierId && p.total - p.paid > 0 && (
                      <button onClick={() => { setPayFor(p); setPayAmount(String(p.total - p.paid)); }} className={btnGhost}>ðŸ’¸ {t("pur.payBtn")}</button>
                    )}
                    <button onClick={() => setConfirmDelete(p)} className={`${btnGhost} hover:!text-red-600`}>ðŸ—‘ï¸</button>
                  </td>
                </tr>
                {expanded === p.id && (
                  <tr>
                    <td colSpan={8} className="bg-zinc-50 px-4 py-3 dark:bg-zinc-800/30">
                      <ul className="space-y-1 text-sm text-zinc-700 dark:text-zinc-300">
                        {p.items.map((i, idx) => <li key={idx}>â€¢ {i.name} â€” {i.qty} Ã— {fmtRs(i.price)} = <b>{fmtRs(i.qty * i.price)}</b></li>)}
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
        <Modal title={t("pur.payTitle")} onClose={() => setPayFor(null)}
          footer={<><button onClick={() => setPayFor(null)} className={btnSecondary}>{t("common.cancel")}</button><button onClick={doPay} disabled={!(Number(payAmount) > 0)} className={btnPrimary}>{t("pur.payConfirm")}</button></>}>
          <div className="space-y-3">
            <p className="text-sm text-zinc-600 dark:text-zinc-300">
              {t("pur.payLeft", { name: payFor.supplierName, left: fmtRs(payFor.total - payFor.paid) })}
            </p>
            <Field label={t("pur.payAmountLabel")}>
              <input autoFocus type="number" min={0} value={payAmount} onChange={(e) => setPayAmount(e.target.value)} className={inputCls} />
            </Field>
          </div>
        </Modal>
      )}

      {confirmDelete && (
        <Modal title={t("pur.deleteTitle")} onClose={() => setConfirmDelete(null)}
          footer={<><button onClick={() => setConfirmDelete(null)} className={btnSecondary}>{t("common.no")}</button><button onClick={() => { onDeletePurchase(confirmDelete.id); setConfirmDelete(null); }} className={btnDanger}>{t("common.yesDelete")}</button></>}>
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            {t("pur.deleteBody", { invoice: confirmDelete.invoice, total: fmtRs(confirmDelete.total) })}
          </p>
        </Modal>
      )}
    </div>
  );
}

