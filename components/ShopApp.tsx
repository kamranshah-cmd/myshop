"use client";

import { useEffect, useState } from "react";
import type { Customer, Expense, LedgerInput, Product, Purchase, PurchaseInput, Sale, SaleInput, ShopDB, Supplier } from "@/lib/shop";
import { customerBalance, emptyDB, fmtDate, seedDB, STORAGE_KEY, supplierBalance, todayStr, uid } from "@/lib/shop";
import type { Session, ShopUser } from "@/lib/auth";
import { clearSession, loadSession, saveSession } from "@/lib/auth";
import { LangContext, LanguageToggle, useLangState } from "@/lib/i18n";
import LoginView from "./LoginView";
import DashboardView from "./DashboardView";
import ProductsView from "./ProductsView";
import { CustomersView, SuppliersView } from "./PeopleViews";
import SalesView from "./SalesView";
import PurchaseView from "./PurchaseView";
import UdhaarView from "./UdhaarView";
import KharchaView from "./KharchaView";

type Section = "dashboard" | "sales" | "purchase" | "products" | "customers" | "suppliers" | "udhaar" | "kharcha";

const NAV: { id: Section; icon: string }[] = [
  { id: "sales", icon: "🧾" },
  { id: "purchase", icon: "🚚" },
  { id: "products", icon: "📦" },
  { id: "customers", icon: "👥" },
  { id: "suppliers", icon: "🏭" },
  { id: "udhaar", icon: "📒" },
  { id: "kharcha", icon: "💸" },
  { id: "dashboard", icon: "📊" },
];

function loadInitialDB(): ShopDB {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ShopDB;
      if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.sales)) {
        return { ...emptyDB(), ...parsed };
      }
    }
  } catch {
    /* corrupt data — seed sample data use hoga */
  }
  return seedDB();
}

export default function ShopApp() {
  const [db, setDb] = useState<ShopDB>(loadInitialDB);
  const langCtx = useLangState();
  const { lang, t } = langCtx;
  const [session, setSession] = useState<Session | null>(loadSession);
  const [section, setSection] = useState<Section>("dashboard");
  const [khataTarget, setKhataTarget] = useState<{ id: string; nonce: number } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Har change par localStorage mein save karo (ShopApp ssr:false ke saath load hota hai)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      /* storage full ho to ignore */
    }
  }, [db]);

  // ---------- Products ----------
  const addProduct = (p: Omit<Product, "id">) => setDb((d) => ({ ...d, products: [...d.products, { ...p, id: uid() }] }));
  const updateProduct = (id: string, p: Omit<Product, "id">) =>
    setDb((d) => ({ ...d, products: d.products.map((x) => (x.id === id ? { ...x, ...p } : x)) }));
  const deleteProduct = (id: string) => setDb((d) => ({ ...d, products: d.products.filter((x) => x.id !== id) }));

  // ---------- Customers ----------
  const addCustomer = (c: Omit<Customer, "id">) => setDb((d) => ({ ...d, customers: [...d.customers, { ...c, id: uid() }] }));
  const updateCustomer = (id: string, c: Omit<Customer, "id">) =>
    setDb((d) => ({ ...d, customers: d.customers.map((x) => (x.id === id ? { ...x, ...c } : x)) }));
  const deleteCustomer = (id: string) =>
    setDb((d) => ({
      ...d,
      customers: d.customers.filter((x) => x.id !== id),
      ledger: d.ledger.filter((e) => !(e.partyType === "customer" && e.partyId === id)),
    }));

  // ---------- Suppliers ----------
  const addSupplier = (s: Omit<Supplier, "id">) => setDb((d) => ({ ...d, suppliers: [...d.suppliers, { ...s, id: uid() }] }));
  const updateSupplier = (id: string, s: Omit<Supplier, "id">) =>
    setDb((d) => ({ ...d, suppliers: d.suppliers.map((x) => (x.id === id ? { ...x, ...s } : x)) }));
  const deleteSupplier = (id: string) =>
    setDb((d) => ({
      ...d,
      suppliers: d.suppliers.filter((x) => x.id !== id),
      ledger: d.ledger.filter((e) => !(e.partyType === "supplier" && e.partyId === id)),
    }));

  // ---------- Sale ----------
  function createSale(input: SaleInput): Sale {
    const n = db.counters.sale + 1;
    const invoice = `SALE-${String(n).padStart(3, "0")}`;
    const customer = input.customerId ? db.customers.find((c) => c.id === input.customerId) : null;
    const sale: Sale = {
      id: uid(),
      invoice,
      date: input.date,
      customerId: input.customerId,
      customerName: customer ? customer.name : "Cash Sale",
      items: input.items,
      discount: input.discount,
      total: input.total,
      paid: input.paid,
      paymentType: input.paymentType,
    };
    const remaining = sale.total - sale.paid;
    setDb((d) => ({
      ...d,
      counters: { ...d.counters, sale: n },
      sales: [sale, ...d.sales],
      products: d.products.map((p) => {
        const line = input.items.find((i) => i.productId === p.id);
        return line ? { ...p, stock: Math.max(0, p.stock - line.qty) } : p;
      }),
      ledger:
        customer && remaining > 0
          ? [...d.ledger, { id: uid(), date: input.date, partyType: "customer" as const, partyId: customer.id, partyName: customer.name, type: "Udhaar" as const, amount: remaining, note: `Sale ${invoice} — udhaar`, refId: sale.id }]
          : d.ledger,
    }));
    return sale;
  }

  function deleteSale(id: string) {
    const sale = db.sales.find((s) => s.id === id);
    if (!sale) return;
    setDb((d) => ({
      ...d,
      sales: d.sales.filter((s) => s.id !== id),
      ledger: d.ledger.filter((e) => e.refId !== id),
      products: d.products.map((p) => {
        const line = sale.items.find((i) => i.productId === p.id);
        return line ? { ...p, stock: p.stock + line.qty } : p;
      }),
    }));
  }

  // ---------- Purchase ----------
  function createPurchase(input: PurchaseInput): Purchase {
    const n = db.counters.purchase + 1;
    const invoice = `PUR-${String(n).padStart(3, "0")}`;
    const supplier = input.supplierId ? db.suppliers.find((s) => s.id === input.supplierId) : null;
    const purchase: Purchase = {
      id: uid(),
      invoice,
      date: input.date,
      supplierId: input.supplierId,
      supplierName: supplier ? supplier.name : "Cash Purchase",
      items: input.items,
      total: input.total,
      paid: input.paid,
      paymentType: input.paymentType,
    };
    setDb((d) => ({
      ...d,
      counters: { ...d.counters, purchase: n },
      purchases: [purchase, ...d.purchases],
      products: d.products.map((p) => {
        const line = input.items.find((i) => i.productId === p.id);
        return line ? { ...p, stock: p.stock + line.qty, purchasePrice: line.price } : p;
      }),
    }));
    return purchase;
  }

  function deletePurchase(id: string) {
    const pur = db.purchases.find((p) => p.id === id);
    if (!pur) return;
    setDb((d) => ({
      ...d,
      purchases: d.purchases.filter((p) => p.id !== id),
      products: d.products.map((p) => {
        const line = pur.items.find((i) => i.productId === p.id);
        return line ? { ...p, stock: Math.max(0, p.stock - line.qty) } : p;
      }),
    }));
  }

  function paySupplier(supplierId: string, amount: number) {
    const supplier = db.suppliers.find((s) => s.id === supplierId);
    if (!supplier) return;
    const remaining = supplierBalance(db, supplierId);
    const amt = Math.min(amount, Math.max(0, remaining));
    if (amt <= 0 && amount <= 0) return;
    setDb((d) => ({
      ...d,
      ledger: [...d.ledger, { id: uid(), date: todayStr(), partyType: "supplier" as const, partyId: supplierId, partyName: supplier.name, type: "Payment" as const, amount: amt > 0 ? amt : amount, note: "Supplier ko payment diya" }],
    }));
  }

  // ---------- Udhaar khata entries ----------
  function addLedgerEntry(input: LedgerInput) {
    const party =
      input.partyType === "customer"
        ? db.customers.find((c) => c.id === input.partyId)
        : db.suppliers.find((s) => s.id === input.partyId);
    if (!party) return;
    setDb((d) => ({
      ...d,
      ledger: [...d.ledger, { id: uid(), date: input.date, partyType: input.partyType, partyId: input.partyId, partyName: party.name, type: input.type, amount: input.amount, note: input.note }],
    }));
  }

  // ---------- Kharcha ----------
  const addExpense = (e: Omit<Expense, "id">) => setDb((d) => ({ ...d, expenses: [{ ...e, id: uid() }, ...d.expenses] }));
  const updateExpense = (id: string, e: Omit<Expense, "id">) =>
    setDb((d) => ({ ...d, expenses: d.expenses.map((x) => (x.id === id ? { ...x, ...e } : x)) }));
  const deleteExpense = (id: string) => setDb((d) => ({ ...d, expenses: d.expenses.filter((x) => x.id !== id) }));

  function openKhata(customerId: string) {
    setKhataTarget({ id: customerId, nonce: Date.now() });
    setSection("udhaar");
  }

  function resetAll(seed: boolean) {
    setDb(seed ? seedDB() : emptyDB());
    setConfirmReset(false);
    setSection("dashboard");
  }

  function handleLogin(user: ShopUser) {
    setSession(saveSession(user));
  }

  function handleLogout() {
    clearSession();
    setSession(null);
    setSection("dashboard");
  }

  if (!session) {
    return (
      <LangContext.Provider value={langCtx}>
        <div dir={lang === "ur" ? "rtl" : "ltr"} className={lang === "ur" ? "lang-ur" : undefined}>
          <LoginView onLogin={handleLogin} />
        </div>
      </LangContext.Provider>
    );
  }

  const udhaarTotal = db.customers.reduce((s, c) => s + Math.max(0, customerBalance(db, c.id)), 0);
  const lowStockCount = db.products.filter((p) => p.stock <= 5).length;

  function badgeFor(id: Section): string | null {
    if (id === "udhaar" && udhaarTotal > 0) return "Rs.";
    if (id === "products" && lowStockCount > 0) return String(lowStockCount);
    return null;
  }

  return (
    <LangContext.Provider value={langCtx}>
    <div
      dir={lang === "ur" ? "rtl" : "ltr"}
      className={`min-h-dvh bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 ${lang === "ur" ? "lang-ur" : ""}`}
    >
      <div className="flex">
        {/* Sidebar — desktop */}
        <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col bg-white text-zinc-900 border-r border-zinc-200 shadow-sm lg:flex">
          <div className="border-b border-zinc-200 px-5 py-5">
            <p className="text-xl font-black tracking-tight text-zinc-900">
              My<span className="text-slate-600">Shop</span> <span aria-hidden>🏪</span>
            </p>
            <p className="mt-0.5 text-xs text-zinc-500">{t("app.tagline")}</p>
            <LanguageToggle className="mt-3 !border-zinc-200 !bg-white !text-zinc-900" />
          </div>
          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
            {NAV.map((n) => (
              <button
                key={n.id}
                onClick={() => setSection(n.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${
                  section === n.id ? "bg-slate-800 text-white shadow" : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                }`}
              >
                <span className="text-base">{n.icon}</span>
                <span className="flex-1">{t(`nav.${n.id}`)}</span>
                {badgeFor(n.id) && (
                  <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${n.id === "products" ? "bg-red-500 text-white" : "bg-slate-400 text-zinc-900"}`}>
                    {badgeFor(n.id)}
                  </span>
                )}
              </button>
            ))}
          </nav>
          <div className="border-t border-zinc-200 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-600 text-sm font-black text-white">
                {session.displayName.trim().charAt(0).toUpperCase() || "?"}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-zinc-900">{session.displayName}</span>
                <span className="block truncate text-xs text-zinc-500">@{session.username}</span>
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm font-bold text-red-400 transition hover:bg-red-500/20"
            >
              🚪 {t("app.logout")}
            </button>
            <p className="mt-3 text-xs text-zinc-400">
              {fmtDate(todayStr())} • {db.products.length} {t("dash.productsWord")} • {db.sales.length} {t("nav.sales")}
            </p>
            <button onClick={() => setConfirmReset(true)} className="mt-2 text-xs font-semibold text-zinc-500 transition hover:text-red-400">
              ↺ {t("app.reset")}
            </button>
            <p className="mt-1 text-[11px] text-zinc-600">{t("app.dataSaved")}</p>
          </div>
        </aside>

        {/* Main */}
        <main className="min-w-0 flex-1">
          {/* Mobile header + nav */}
          <div className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95 lg:hidden">
            <div className="flex items-center justify-between px-4 py-3">
              <p className="text-lg font-black text-zinc-900 dark:text-zinc-50">
                My<span className="text-slate-600 dark:text-slate-400">Shop</span> 🏪
              </p>
              <div className="flex items-center gap-2">
                <LanguageToggle />
                <span className="hidden text-xs text-zinc-500 sm:block dark:text-zinc-400">{fmtDate(todayStr())}</span>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-100 dark:border-red-900 dark:bg-red-900/20 dark:text-red-300"
                  title={`Logout (${session.displayName})`}
                >
                  🚪 {t("app.logout")}
                </button>
              </div>
            </div>
            <nav className="flex gap-1.5 overflow-x-auto px-3 pb-3">
              {NAV.map((n) => (
                <button
                  key={n.id}
                  onClick={() => setSection(n.id)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold whitespace-nowrap transition ${
                    section === n.id ? "bg-slate-800 text-white" : "border border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                  }`}
                >
                  {n.icon} {t(`nav.${n.id}`)}
                  {badgeFor(n.id) && <span className={`rounded-full px-1 text-[9px] ${n.id === "products" ? "bg-red-500 text-white" : "bg-slate-400 text-zinc-900"}`}>{badgeFor(n.id)}</span>}
                </button>
              ))}
            </nav>
          </div>

          <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-6">
            {section === "dashboard" && <DashboardView db={db} onNavigate={(s) => setSection(s as Section)} />}
            {section === "sales" && <SalesView db={db} onCreateSale={createSale} onDeleteSale={deleteSale} />}
            {section === "purchase" && <PurchaseView db={db} onCreatePurchase={createPurchase} onDeletePurchase={deletePurchase} onPaySupplier={paySupplier} />}
            {section === "products" && <ProductsView db={db} onAdd={addProduct} onUpdate={updateProduct} onDelete={deleteProduct} />}
            {section === "customers" && (
              <CustomersView db={db} onAdd={addCustomer} onUpdate={updateCustomer} onDelete={deleteCustomer} onOpenKhata={openKhata} />
            )}
            {section === "suppliers" && <SuppliersView db={db} onAdd={addSupplier} onUpdate={updateSupplier} onDelete={deleteSupplier} />}
            {section === "udhaar" && (
              <UdhaarView key={khataTarget?.nonce ?? 0} db={db} onAddEntry={addLedgerEntry} initialCustomerId={khataTarget?.id ?? null} />
            )}
            {section === "kharcha" && <KharchaView db={db} onAdd={addExpense} onUpdate={updateExpense} onDelete={deleteExpense} />}

            <p className="mt-8 text-center text-xs text-zinc-400 dark:text-zinc-500 lg:hidden">
              <button onClick={() => setConfirmReset(true)} className="font-semibold hover:text-red-500">↺ {t("app.reset")}</button> • MyShop
            </p>
          </div>
        </main>
      </div>

      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setConfirmReset(false)} />
          <div className="relative w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl dark:bg-zinc-900">
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">{t("app.resetTitle")}</h3>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">{t("app.resetBody")}</p>
            <div className="mt-4 flex flex-col gap-2">
              <button onClick={() => resetAll(true)} className="rounded-lg bg-slate-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-slate-900">
                {t("app.resetSample")}
              </button>
              <button onClick={() => resetAll(false)} className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700">
                {t("app.resetEmpty")}
              </button>
              <button onClick={() => setConfirmReset(false)} className="rounded-lg border border-zinc-200 px-4 py-2.5 text-sm font-bold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200">
                {t("app.resetCancel")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </LangContext.Provider>
  );
}
