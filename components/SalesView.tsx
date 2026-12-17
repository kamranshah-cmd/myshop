"use client";

import { Fragment, useMemo, useState } from "react";
import type { LineItem, PaymentType, Sale, SaleInput, ShopDB } from "@/lib/shop";
import { fmtDate, fmtRs, todayStr } from "@/lib/shop";
import { Badge, btnDanger, btnGhost, btnPrimary, btnSecondary, EmptyState, Field, inputCls, Modal, SearchBar, TableWrap, tdCls, thCls } from "./ui";
import { paymentLabel, useLang } from "@/lib/i18n";

export default function SalesView({
  db,
  onCreateSale,
  onDeleteSale,
}: {
  db: ShopDB;
  onCreateSale: (input: SaleInput) => Sale;
  onDeleteSale: (id: string) => void;
}) {
  const { t } = useLang();
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Sale | null>(null);
  const [savedMsg, setSavedMsg] = useState("");

  // Form state
  const [date, setDate] = useState(todayStr());
  const [customerId, setCustomerId] = useState<string>("cash");
  const [items, setItems] = useState<LineItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [paymentType, setPaymentType] = useState<PaymentType>("Cash");
  const [paidInput, setPaidInput] = useState<string>("");

  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
  const total = Math.max(0, subtotal - discount);
  const paid = paymentType === "Cash" ? total : paymentType === "Udhaar" ? 0 : Math.min(total, Number(paidInput) || 0);
  const isCashCustomer = customerId === "cash";
  const overStock = items.some((i) => {
    const p = db.products.find((x) => x.id === i.productId);
    return p && i.qty > p.stock;
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...db.sales]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((s) => !q || s.invoice.toLowerCase().includes(q) || s.customerName.toLowerCase().includes(q));
  }, [db.sales, search]);

  function addProduct(productId: string) {
    const p = db.products.find((x) => x.id === productId);
    if (!p) return;
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (existing) return prev.map((i) => (i.productId === productId ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { productId: p.id, name: p.name, qty: 1, price: p.salePrice, purchasePrice: p.purchasePrice }];
    });
  }

  function resetForm() {
    setItems([]);
    setDiscount(0);
    setCustomerId("cash");
    setPaymentType("Cash");
    setPaidInput("");
    setDate(todayStr());
  }

  function save() {
    if (items.length === 0 || overStock) return;
    if (!isCashCustomer) { /* ok */ }
    if (isCashCustomer && paymentType !== "Cash") return; // udhaar ke liye customer lazmi
    const sale = onCreateSale({
      date,
      customerId: isCashCustomer ? null : customerId,
      items,
      discount,
      total,
      paid,
      paymentType,
    });
    setSavedMsg(`âœ… ${t("sale.saved", { invoice: sale.invoice, total: fmtRs(sale.total) })}`);
    resetForm();
    setShowForm(false);
    setTimeout(() => setSavedMsg(""), 4000);
  }

  const sortedProducts = [...db.products].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">{t("sale.title")}</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{t("sale.subtitle")}</p>
        </div>
        <button onClick={() => setShowForm((v) => !v)} className={btnPrimary}>
          {showForm ? t("common.closeForm") : t("sale.newBtn")}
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
            <Field label={t("sale.customer")}>
              <select value={customerId} onChange={(e) => { setCustomerId(e.target.value); if (e.target.value === "cash") setPaymentType("Cash"); }} className={inputCls}>
                <option value="cash">{t("sale.cashSaleOpt")}</option>
                {db.customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label={t("sale.payment")}>
              <div className="flex overflow-hidden rounded-lg border border-zinc-300 dark:border-zinc-700">
                {(["Cash", "Udhaar", "Partial"] as PaymentType[]).map((pt) => (
                  <button
                    key={pt}
                    type="button"
                    disabled={isCashCustomer && pt !== "Cash"}
                    onClick={() => setPaymentType(pt)}
                    className={`flex-1 px-2 py-2 text-sm font-semibold transition ${
                      paymentType === pt ? "bg-slate-600 text-white" : "bg-white text-zinc-600 hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-300"
                    } disabled:opacity-40`}
                  >
                    {paymentLabel(t, pt)}
                  </button>
                ))}
              </div>
              {isCashCustomer && <p className="mt-1 text-[11px] text-zinc-500">{t("sale.udhaarNeedCustomer")}</p>}
            </Field>
          </div>

          {/* Product picker */}
          <div className="mt-4">
            <p className="mb-2 text-xs font-bold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">{t("sale.pickProducts")}</p>
            <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-zinc-900/50">
              {sortedProducts.length === 0 && <p className="p-2 text-sm text-zinc-500">{t("sale.noProductsYet")}</p>}
              {sortedProducts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => addProduct(p.id)}
                  className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-left text-xs transition hover:border-slate-400 hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-800 dark:hover:bg-slate-900/20"
                >
                  <span className="font-semibold text-zinc-800 dark:text-zinc-100">{p.name}</span>{" "}
                  <span className="text-zinc-500 dark:text-zinc-400">â€¢ {fmtRs(p.salePrice)} â€¢ {t("common.stock")} {p.stock}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Lines */}
          {items.length > 0 ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="text-left text-xs text-zinc-500 uppercase dark:text-zinc-400">
                    <th className="pb-2 pr-2 font-bold">{t("sale.thItem")}</th>
                    <th className="w-24 pb-2 pr-2 font-bold">{t("sale.thQty")}</th>
                    <th className="w-32 pb-2 pr-2 font-bold">{t("sale.thRate")}</th>
                    <th className="w-28 pb-2 pr-2 font-bold">{t("sale.thAmount")}</th>
                    <th className="pb-2 font-bold" />
                  </tr>
                </thead>
                <tbody>
                  {items.map((i) => {
                    const p = db.products.find((x) => x.id === i.productId);
                    const stockLow = p && i.qty > p.stock;
                    return (
                      <tr key={i.productId} className="border-t border-zinc-100 dark:border-zinc-800">
                        <td className="py-2 pr-2">
                          <span className="font-medium text-zinc-900 dark:text-zinc-100">{i.name}</span>
                          {stockLow && <span className="ml-1 text-xs font-bold text-red-500">âš ï¸ {t("sale.stockIs", { stock: p.stock })}</span>}
                        </td>
                        <td className="py-2 pr-2">
                          <input type="number" min={1} value={i.qty}
                            onChange={(e) => setItems((prev) => prev.map((x) => x.productId === i.productId ? { ...x, qty: Math.max(0, Number(e.target.value)) } : x))}
                            className={`${inputCls} !py-1.5`} />
                        </td>
                        <td className="py-2 pr-2">
                          <input type="number" min={0} value={i.price}
                            onChange={(e) => setItems((prev) => prev.map((x) => x.productId === i.productId ? { ...x, price: Number(e.target.value) } : x))}
                            className={`${inputCls} !py-1.5`} />
                        </td>
                        <td className="py-2 pr-2 font-semibold text-zinc-900 dark:text-zinc-100">{fmtRs(i.qty * i.price)}</td>
                        <td className="py-2">
                          <button type="button" onClick={() => setItems((prev) => prev.filter((x) => x.productId !== i.productId))} className="text-red-500 hover:text-red-700">âœ•</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-4 rounded-lg bg-zinc-50 px-3 py-3 text-sm text-zinc-500 dark:bg-zinc-800/50">{t("sale.clickHint")}</p>
          )}

          {/* Totals */}
          <div className="mt-4 flex flex-col gap-4 border-t border-zinc-200 pt-4 dark:border-zinc-800 sm:flex-row sm:items-end sm:justify-between">
            <div className="grid w-full max-w-sm grid-cols-2 gap-2">
              <Field label={t("sale.discount")}>
                <input type="number" min={0} value={discount || ""} onChange={(e) => setDiscount(Number(e.target.value))} placeholder="0" className={inputCls} />
              </Field>
              {paymentType === "Partial" && (
                <Field label={t("sale.paidNow")}>
                  <input type="number" min={0} value={paidInput} onChange={(e) => setPaidInput(e.target.value)} placeholder="0" className={inputCls} />
                </Field>
              )}
            </div>
            <div className="text-sm sm:text-right">
              <p className="text-zinc-500 dark:text-zinc-400">{t("sale.subtotal")}: {fmtRs(subtotal)}{discount > 0 && <> {t("sale.discountMinus", { amount: fmtRs(discount) })}</>}</p>
              <p className="text-xl font-bold text-zinc-900 dark:text-zinc-50">{t("common.total")}: {fmtRs(total)}</p>
              <p className="text-zinc-600 dark:text-zinc-300">
                {paymentType === "Cash"
                  ? t("sale.cashWillGet", { total: fmtRs(total) })
                  : paymentType === "Udhaar"
                    ? t("sale.fullUdhaar", { total: fmtRs(total) })
                    : t("sale.partialNote", { paid: fmtRs(paid), left: fmtRs(total - paid) })}
              </p>
            </div>
          </div>

          {overStock && <p className="mt-2 text-sm font-semibold text-red-600">âš ï¸ {t("sale.overStockWarn")}</p>}

          <div className="mt-4 flex justify-end gap-2">
            <button onClick={() => { resetForm(); setShowForm(false); }} className={btnSecondary}>{t("common.cancel")}</button>
            <button onClick={save} disabled={items.length === 0 || overStock || (isCashCustomer && paymentType !== "Cash")} className={btnPrimary}>
              {t("sale.saveBtn")}
            </button>
          </div>
        </div>
      )}

      <SearchBar value={search} onChange={setSearch} placeholder={t("sale.searchPh")} />

      {filtered.length === 0 ? (
        <EmptyState title={t("sale.emptyTitle")} hint={t("sale.emptyHint")} />
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <th className={thCls}>{t("sale.thInvoice")}</th>
              <th className={thCls}>{t("common.date")}</th>
              <th className={thCls}>{t("sale.customer")}</th>
              <th className={thCls}>{t("common.total")}</th>
              <th className={thCls}>{t("sale.thPaidRecv")}</th>
              <th className={thCls}>{t("sale.thRemaining")}</th>
              <th className={thCls}>{t("sale.payment")}</th>
              <th className={thCls}>{t("common.action")}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <Fragment key={s.id}>
                <tr className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                  <td className={tdCls}>
                    <button onClick={() => setExpanded(expanded === s.id ? null : s.id)} className="font-bold text-slate-700 hover:underline dark:text-slate-400">
                      {s.invoice} {expanded === s.id ? "â–¾" : "â–¸"}
                    </button>
                  </td>
                  <td className={tdCls}>{fmtDate(s.date)}</td>
                  <td className={tdCls}>{s.customerName}</td>
                  <td className={tdCls}><b>{fmtRs(s.total)}</b>{s.discount > 0 && <span className="text-xs text-zinc-500"> (âˆ’{fmtRs(s.discount)})</span>}</td>
                  <td className={tdCls}>{fmtRs(s.paid)}</td>
                  <td className={tdCls}>{s.total - s.paid > 0 ? <span className="font-semibold text-amber-600">{fmtRs(s.total - s.paid)}</span> : "â€”"}</td>
                  <td className={tdCls}><Badge tone={s.paymentType === "Cash" ? "green" : s.paymentType === "Udhaar" ? "amber" : "blue"}>{paymentLabel(t, s.paymentType)}</Badge></td>
                  <td className={tdCls}>
                    <button onClick={() => setConfirmDelete(s)} className={`${btnGhost} hover:!text-red-600`}>ðŸ—‘ï¸ {t("common.delete")}</button>
                  </td>
                </tr>
                {expanded === s.id && (
                  <tr>
                    <td colSpan={8} className="bg-zinc-50 px-4 py-3 dark:bg-zinc-800/30">
                      <ul className="space-y-1 text-sm text-zinc-700 dark:text-zinc-300">
                        {s.items.map((i, idx) => (
                          <li key={idx}>â€¢ {i.name} â€” {i.qty} Ã— {fmtRs(i.price)} = <b>{fmtRs(i.qty * i.price)}</b></li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </TableWrap>
      )}

      {confirmDelete && (
        <Modal title={t("sale.deleteTitle")} onClose={() => setConfirmDelete(null)}
          footer={<><button onClick={() => setConfirmDelete(null)} className={btnSecondary}>{t("common.noKeep")}</button><button onClick={() => { onDeleteSale(confirmDelete.id); setConfirmDelete(null); }} className={btnDanger}>{t("common.yesDelete")}</button></>}>
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            {t("sale.deleteBody", { invoice: confirmDelete.invoice, total: fmtRs(confirmDelete.total) })}
          </p>
        </Modal>
      )}
    </div>
  );
}

