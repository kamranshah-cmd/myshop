"use client";

import { useMemo, useState } from "react";
import type { LedgerInput, ShopDB } from "@/lib/shop";
import { customerBalance, fmtDate, fmtRs, supplierBalance, todayStr, totalPayable, totalReceivable } from "@/lib/shop";
import { Badge, btnPrimary, btnSecondary, EmptyState, Field, inputCls, Modal, SearchBar, StatCard, TableWrap, tdCls, thCls } from "./ui";
import { useLang } from "@/lib/i18n";

export default function UdhaarView({
  db,
  onAddEntry,
  initialCustomerId,
}: {
  db: ShopDB;
  onAddEntry: (input: LedgerInput) => void;
  initialCustomerId?: string | null;
}) {
  const { t } = useLang();
  const [tab, setTab] = useState<"customer" | "supplier">("customer");
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<string | null>(initialCustomerId ?? null);
  const [selectedSupplier, setSelectedSupplier] = useState<string | null>(null);
  const [entryFor, setEntryFor] = useState<{ partyType: "customer" | "supplier"; partyId: string; partyName: string; type: "Udhaar" | "Payment" } | null>(null);
  const [amount, setAmount] = useState("");
  const [entryDate, setEntryDate] = useState(todayStr());
  const [note, setNote] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  const receivable = totalReceivable(db);
  const payable = totalPayable(db);

  const customersWithBal = useMemo(
    () =>
      db.customers
        .map((c) => ({ c, bal: customerBalance(db, c.id) }))
        .filter(({ c }) => {
          const q = search.trim().toLowerCase();
          return !q || c.name.toLowerCase().includes(q) || c.phone.includes(q);
        })
        .sort((a, b) => b.bal - a.bal),
    [db, search]
  );

  const suppliersWithBal = useMemo(
    () =>
      db.suppliers
        .map((s) => ({ s, bal: supplierBalance(db, s.id) }))
        .filter(({ s }) => {
          const q = search.trim().toLowerCase();
          return !q || s.name.toLowerCase().includes(q) || s.company.toLowerCase().includes(q);
        })
        .sort((a, b) => b.bal - a.bal),
    [db, search]
  );

  // Selected customer ka khata — running balance ke saath
  const customerLedger = useMemo(() => {
    if (!selectedCustomer) return [];
    const entries = db.ledger
      .filter((e) => e.partyType === "customer" && e.partyId === selectedCustomer)
      .sort((a, b) => a.date.localeCompare(b.date));
    let running = 0;
    return entries.map((e) => {
      running += e.type === "Udhaar" ? e.amount : -e.amount;
      return { ...e, running };
    });
  }, [db.ledger, selectedCustomer]);

  const selectedCustomerObj = db.customers.find((c) => c.id === selectedCustomer);
  const selectedSupplierObj = db.suppliers.find((s) => s.id === selectedSupplier);
  const supplierPurchases = selectedSupplier
    ? db.purchases.filter((p) => p.supplierId === selectedSupplier)
    : [];
  const supplierPayments = selectedSupplier
    ? db.ledger.filter((e) => e.partyType === "supplier" && e.partyId === selectedSupplier)
    : [];

  function openEntry(partyType: "customer" | "supplier", partyId: string, partyName: string, type: "Udhaar" | "Payment", defaultAmount?: number) {
    setEntryFor({ partyType, partyId, partyName, type });
    setAmount(defaultAmount ? String(defaultAmount) : "");
    setEntryDate(todayStr());
    setNote("");
  }

  function saveEntry() {
    if (!entryFor) return;
    const amt = Number(amount) || 0;
    if (amt <= 0) return;
    onAddEntry({
      date: entryDate,
      partyType: entryFor.partyType,
      partyId: entryFor.partyId,
      type: entryFor.type,
      amount: amt,
      note: note.trim() || (entryFor.type === "Payment" ? t("ud.defaultPayNote") : t("ud.defaultUdhaarNote")),
    });
    setSavedMsg(
      entryFor.type === "Payment"
        ? `✅ ${t("ud.savedPay", { name: entryFor.partyName, amount: fmtRs(amt) })}`
        : `✅ ${t("ud.savedUdhaar", { name: entryFor.partyName, amount: fmtRs(amt) })}`
    );
    setEntryFor(null);
    setTimeout(() => setSavedMsg(""), 3500);
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">{t("ud.title")}</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{t("ud.subtitle")}</p>
      </div>

      {savedMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-900/20 dark:text-emerald-300">
          {savedMsg}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <StatCard title={t("ud.receivableCard")} value={fmtRs(receivable)} sub={t("ud.fromCustomers", { n: db.customers.filter((c) => customerBalance(db, c.id) > 0).length })} accent="text-sky-600 dark:text-sky-400" />
        <StatCard title={t("ud.payableCard")} value={fmtRs(payable)} sub={t("ud.toSuppliers", { n: db.suppliers.filter((s) => supplierBalance(db, s.id) > 0).length })} accent="text-red-500" />
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <button onClick={() => setTab("customer")} className={`rounded-lg px-4 py-2 text-sm font-bold transition ${tab === "customer" ? "bg-emerald-600 text-white" : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"}`}>
          {t("ud.tabCustomer")}
        </button>
        <button onClick={() => setTab("supplier")} className={`rounded-lg px-4 py-2 text-sm font-bold transition ${tab === "supplier" ? "bg-emerald-600 text-white" : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"}`}>
          {t("ud.tabSupplier")}
        </button>
      </div>

      <SearchBar value={search} onChange={setSearch} placeholder={tab === "customer" ? t("ud.searchCustomer") : t("ud.searchSupplier")} />

      {tab === "customer" && (
        <div className="grid gap-4 lg:grid-cols-5">
          {/* Customer list */}
          <div className="lg:col-span-2">
            {customersWithBal.length === 0 ? (
              <EmptyState title={t("ud.noCustomers")} hint={t("ud.noCustomersHint")} />
            ) : (
              <div className="space-y-2">
                {customersWithBal.map(({ c, bal }) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCustomer(c.id)}
                    className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                      selectedCustomer === c.id
                        ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20"
                        : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900"
                    }`}
                  >
                    <span>
                      <span className="block font-semibold text-zinc-900 dark:text-zinc-100">{c.name}</span>
                      <span className="block text-xs text-zinc-500 dark:text-zinc-400">{c.phone || "—"}</span>
                    </span>
                    <span className="text-right">
                      {bal > 0 ? <span className="font-bold text-amber-600">{t("cust.lenaAmt", { amount: fmtRs(bal) })}</span> : bal < 0 ? <span className="font-bold text-sky-600">{t("cust.zyadaAmt", { amount: fmtRs(-bal) })}</span> : <span className="font-bold text-emerald-600">{t("cust.settled")}</span>}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Khata detail */}
          <div className="lg:col-span-3">
            {!selectedCustomerObj ? (
              <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-14 text-center dark:border-zinc-700 dark:bg-zinc-900">
                <p className="text-3xl">📒</p>
                <p className="mt-2 font-semibold text-zinc-800 dark:text-zinc-100">{t("ud.pickCustomerTitle")}</p>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">{t("ud.pickCustomerSub")}</p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                  <div>
                    <p className="text-lg font-bold text-zinc-900 dark:text-zinc-50">{selectedCustomerObj.name}</p>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      {t("ud.baqiUdhaar")}{" "}
                      <b className={customerBalance(db, selectedCustomerObj.id) > 0 ? "text-amber-600" : "text-emerald-600"}>
                        {fmtRs(customerBalance(db, selectedCustomerObj.id))}
                      </b>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => openEntry("customer", selectedCustomerObj.id, selectedCustomerObj.name, "Payment", Math.max(0, customerBalance(db, selectedCustomerObj.id)))} className={btnPrimary}>
                      {t("ud.jamaBtn")}
                    </button>
                    <button onClick={() => openEntry("customer", selectedCustomerObj.id, selectedCustomerObj.name, "Udhaar")} className={btnSecondary}>
                      {t("ud.udhaarDoBtn")}
                    </button>
                  </div>
                </div>

                <TableWrap>
                  <thead>
                    <tr><th className={thCls}>{t("common.date")}</th><th className={thCls}>{t("ud.thDetail")}</th><th className={thCls}>{t("ud.thUdhaarPlus")}</th><th className={thCls}>{t("ud.thJamaMinus")}</th><th className={thCls}>{t("ud.thBalance")}</th></tr>
                  </thead>
                  <tbody>
                    {customerLedger.length === 0 ? (
                      <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-zinc-500">{t("ud.noEntries")}</td></tr>
                    ) : (
                      customerLedger.map((e) => (
                        <tr key={e.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                          <td className={tdCls}>{fmtDate(e.date)}</td>
                          <td className={tdCls}>{e.note}</td>
                          <td className={tdCls}>{e.type === "Udhaar" ? <span className="font-semibold text-amber-600">{fmtRs(e.amount)}</span> : "—"}</td>
                          <td className={tdCls}>{e.type === "Payment" ? <span className="font-semibold text-emerald-600">{fmtRs(e.amount)}</span> : "—"}</td>
                          <td className={tdCls}><b>{fmtRs(e.running)}</b></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </TableWrap>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "supplier" && (
        <div className="grid gap-4 lg:grid-cols-5">
          <div className="lg:col-span-2">
            {suppliersWithBal.length === 0 ? (
              <EmptyState title={t("ud.noSuppliers")} hint={t("ud.noSuppliersHint")} />
            ) : (
              <div className="space-y-2">
                {suppliersWithBal.map(({ s, bal }) => (
                  <button key={s.id} onClick={() => setSelectedSupplier(s.id)}
                    className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition ${selectedSupplier === s.id ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20" : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900"}`}>
                    <span>
                      <span className="block font-semibold text-zinc-900 dark:text-zinc-100">{s.name}</span>
                      <span className="block text-xs text-zinc-500 dark:text-zinc-400">{s.company || s.phone || "—"}</span>
                    </span>
                    <span className="text-right">
                      {bal > 0 ? <span className="font-bold text-red-500">{t("sup.denaAmt", { amount: fmtRs(bal) })}</span> : <span className="font-bold text-emerald-600">{t("cust.settled")}</span>}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-3">
            {!selectedSupplierObj ? (
              <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-14 text-center dark:border-zinc-700 dark:bg-zinc-900">
                <p className="text-3xl">🚚</p>
                <p className="mt-2 font-semibold text-zinc-800 dark:text-zinc-100">{t("ud.pickSupplierTitle")}</p>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">{t("ud.pickSupplierSub")}</p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                  <div>
                    <p className="text-lg font-bold text-zinc-900 dark:text-zinc-50">{selectedSupplierObj.name}</p>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      {t("ud.totalPayableLeft")} <b className="text-red-500">{fmtRs(supplierBalance(db, selectedSupplierObj.id))}</b>
                    </p>
                  </div>
                  <button onClick={() => openEntry("supplier", selectedSupplierObj.id, selectedSupplierObj.name, "Payment", Math.max(0, supplierBalance(db, selectedSupplierObj.id)))} className={btnPrimary}>
                    {t("ud.denaDoBtn")}
                  </button>
                </div>

                <TableWrap>
                  <thead>
                    <tr><th className={thCls}>{t("common.date")}</th><th className={thCls}>{t("ud.thDetail")}</th><th className={thCls}>{t("ud.thInvoiceTotal")}</th><th className={thCls}>{t("ud.thPaid")}</th><th className={thCls}>{t("ud.thRemaining")}</th></tr>
                  </thead>
                  <tbody>
                    {supplierPurchases.length === 0 && supplierPayments.length === 0 ? (
                      <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-zinc-500">{t("ud.noRecord")}</td></tr>
                    ) : (
                      <>
                        {supplierPurchases.map((p) => (
                          <tr key={p.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                            <td className={tdCls}>{fmtDate(p.date)}</td>
                            <td className={tdCls}>{t("ud.purchaseWord")} {p.invoice}</td>
                            <td className={tdCls}>{fmtRs(p.total)}</td>
                            <td className={tdCls}>{fmtRs(p.paid)}</td>
                            <td className={tdCls}>{p.total - p.paid > 0 ? <span className="font-semibold text-red-500">{fmtRs(p.total - p.paid)}</span> : <Badge tone="green">{t("ud.clearBadge")}</Badge>}</td>
                          </tr>
                        ))}
                        {supplierPayments.map((e) => (
                          <tr key={e.id} className="bg-emerald-50/50 hover:bg-emerald-50 dark:bg-emerald-900/10">
                            <td className={tdCls}>{fmtDate(e.date)}</td>
                            <td className={tdCls}>💸 {e.note}</td>
                            <td className={tdCls} colSpan={2}><span className="font-semibold text-emerald-600">{t("ud.paymentRow", { amount: fmtRs(e.amount) })}</span></td>
                            <td className={tdCls}>—</td>
                          </tr>
                        ))}
                      </>
                    )}
                  </tbody>
                </TableWrap>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{t("ud.supplierNote")}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {entryFor && (
        <Modal
          title={entryFor.type === "Payment" ? (entryFor.partyType === "customer" ? t("ud.entryPayCustomer") : t("ud.entryPaySupplier")) : t("ud.entryUdhaarTitle")}
          onClose={() => setEntryFor(null)}
          footer={<><button onClick={() => setEntryFor(null)} className={btnSecondary}>{t("common.cancel")}</button><button onClick={saveEntry} disabled={!(Number(amount) > 0)} className={btnPrimary}>{t("common.save")} ✓</button></>}
        >
          <div className="space-y-3">
            <p className="text-sm text-zinc-600 dark:text-zinc-300">
              {entryFor.type === "Payment"
                ? t("ud.entrySubPay", { name: entryFor.partyName })
                : t("ud.entrySubUdhaar", { name: entryFor.partyName })}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t("common.date")}><input type="date" value={entryDate} onChange={(e) => setEntryDate(e.target.value)} className={inputCls} /></Field>
              <Field label={t("ud.amountLabel")}><input autoFocus type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" className={inputCls} /></Field>
              <Field label={t("ud.noteLabel")} span2>
                <input value={note} onChange={(e) => setNote(e.target.value)} placeholder={entryFor.type === "Payment" ? t("ud.notePhPay") : t("ud.notePhUdhaar")} className={inputCls} />
              </Field>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
