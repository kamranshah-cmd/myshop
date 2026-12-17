"use client";

import { useMemo } from "react";
import type { ShopDB } from "@/lib/shop";
import {
  fmtDate,
  fmtRs,
  lowStockProducts,
  saleCost,
  stockValue,
  todayStr,
  totalPayable,
  totalProfit,
  totalReceivable,
} from "@/lib/shop";
import { Badge, StatCard } from "./ui";
import { expenseCategoryLabel, paymentLabel, unitLabel, useLang } from "@/lib/i18n";

function last7Days(db: ShopDB) {
  const days: { label: string; date: string; total: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const total = db.sales.filter((s) => s.date === iso).reduce((sum, s) => sum + s.total, 0);
    days.push({ label: d.toLocaleDateString("en-GB", { weekday: "short" }), date: iso, total });
  }
  return days;
}

export default function DashboardView({
  db,
  onNavigate,
}: {
  db: ShopDB;
  onNavigate: (section: string) => void;
}) {
  const { t } = useLang();
  const today = todayStr();
  const todaySales = db.sales.filter((s) => s.date === today).reduce((s, x) => s + x.total, 0);
  const totalSales = db.sales.reduce((s, x) => s + x.total, 0);
  const totalPurchase = db.purchases.reduce((s, x) => s + x.total, 0);
  const totalExpenses = db.expenses.reduce((s, x) => s + x.amount, 0);
  const profit = totalProfit(db);
  const receivable = totalReceivable(db);
  const payable = totalPayable(db);
  const lowStock = lowStockProducts(db);
  const days = last7Days(db);
  const maxDay = Math.max(1, ...days.map((d) => d.total));

  const expenseByCat = useMemo(() => {
    const map = new Map<string, number>();
    db.expenses.forEach((e) => map.set(e.category, (map.get(e.category) ?? 0) + e.amount));
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [db.expenses]);
  const maxExp = Math.max(1, ...expenseByCat.map(([, v]) => v));

  const topProducts = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; amount: number }>();
    db.sales.forEach((s) =>
      s.items.forEach((i) => {
        const cur = map.get(i.name) ?? { name: i.name, qty: 0, amount: 0 };
        cur.qty += i.qty;
        cur.amount += i.qty * i.price;
        map.set(i.name, cur);
      })
    );
    return [...map.values()].sort((a, b) => b.amount - a.amount).slice(0, 5);
  }, [db.sales]);

  const recentSales = [...db.sales].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">{t("dash.hello")} ðŸ‘‹</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {fmtDate(today)} â€” {t("dash.subtitle")}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => onNavigate("sales")} className="rounded-lg bg-slate-600 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700">
            {t("dash.newSale")}
          </button>
          <button onClick={() => onNavigate("kharcha")} className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
            {t("dash.newKharcha")}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard title={t("dash.todaySales")} value={fmtRs(todaySales)} sub={`${db.sales.filter((s) => s.date === today).length} ${t("dash.salesToday")}`} />
        <StatCard title={t("dash.totalSales")} value={fmtRs(totalSales)} sub={`${db.sales.length} ${t("dash.invoices")}`} />
        <StatCard title={t("dash.profit")} value={fmtRs(profit)} sub={t("dash.profitSub")} accent={profit >= 0 ? "text-slate-600 dark:text-slate-400" : "text-red-600"} />
        <StatCard title={t("dash.totalKharcha")} value={fmtRs(totalExpenses)} sub={`${db.expenses.length} ${t("dash.entries")}`} accent="text-amber-600 dark:text-amber-400" />
        <StatCard title={t("dash.receivable")} value={fmtRs(receivable)} sub={t("dash.receivableSub")} accent="text-sky-600 dark:text-sky-400" />
        <StatCard title={t("dash.payable")} value={fmtRs(payable)} sub={t("dash.payableSub")} accent="text-red-500" />
        <StatCard title={t("dash.stockValue")} value={fmtRs(stockValue(db))} sub={`${db.products.length} ${t("dash.productsWord")}`} />
        <StatCard title={t("dash.totalPurchase")} value={fmtRs(totalPurchase)} sub={`${db.purchases.length} ${t("dash.purchasesWord")}`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* 7 din ki sale chart */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-2">
          <h3 className="font-bold text-zinc-900 dark:text-zinc-50">{t("dash.last7")}</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{t("dash.last7Sub")}</p>
          <div className="mt-4 flex h-40 items-end gap-2 sm:gap-3">
            {days.map((d) => (
              <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">
                  {d.total > 0 ? fmtRs(d.total).replace("Rs. ", "") : ""}
                </span>
                <div
                  className="w-full rounded-t-md bg-slate-500 transition-all"
                  style={{ height: `${Math.max(3, (d.total / maxDay) * 120)}px` }}
                  title={`${fmtDate(d.date)}: ${fmtRs(d.total)}`}
                />
                <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Kharcha category */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="font-bold text-zinc-900 dark:text-zinc-50">{t("dash.kharchaCat")}</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{t("dash.kharchaCatSub")}</p>
          {expenseByCat.length === 0 ? (
            <p className="mt-6 text-sm text-zinc-500">{t("dash.noKharcha")}</p>
          ) : (
            <div className="mt-4 space-y-3">
              {expenseByCat.map(([cat, amt]) => (
                <div key={cat}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium text-zinc-700 dark:text-zinc-300">{expenseCategoryLabel(t, cat)}</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">{fmtRs(amt)}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <div className="h-full rounded-full bg-amber-500" style={{ width: `${(amt / maxExp) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Recent sales */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-bold text-zinc-900 dark:text-zinc-50">{t("dash.recentSales")}</h3>
            <button onClick={() => onNavigate("sales")} className="text-xs font-bold text-slate-600 hover:underline">
              {t("dash.viewAll")}
            </button>
          </div>
          {recentSales.length === 0 ? (
            <p className="text-sm text-zinc-500">{t("dash.noSales")}</p>
          ) : (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {recentSales.map((s) => (
                <li key={s.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{s.customerName}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {s.invoice} â€¢ {fmtDate(s.date)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{fmtRs(s.total)}</p>
                    <Badge tone={s.paymentType === "Cash" ? "green" : s.paymentType === "Udhaar" ? "amber" : "blue"}>{paymentLabel(t, s.paymentType)}</Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Low stock + top products */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-bold text-zinc-900 dark:text-zinc-50">
                âš ï¸ {t("dash.lowStock")} <span className="text-red-500">({lowStock.length})</span>
              </h3>
              <button onClick={() => onNavigate("products")} className="text-xs font-bold text-slate-600 hover:underline">
                {t("nav.products")} â†’
              </button>
            </div>
            {lowStock.length === 0 ? (
              <p className="text-sm text-zinc-500">{t("dash.stockOk")}</p>
            ) : (
              <ul className="space-y-2">
                {lowStock.slice(0, 5).map((p) => (
                  <li key={p.id} className="flex items-center justify-between text-sm">
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">{p.name}</span>
                    <Badge tone="red">{t("dash.onlyLeft", { stock: p.stock, unit: unitLabel(t, p.unit) })}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <h3 className="mb-3 font-bold text-zinc-900 dark:text-zinc-50">{t("dash.topProducts")}</h3>
            {topProducts.length === 0 ? (
              <p className="text-sm text-zinc-500">{t("dash.noTop")}</p>
            ) : (
              <ul className="space-y-2">
                {topProducts.map((t_, i) => (
                  <li key={t_.name} className="flex items-center justify-between text-sm">
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">
                      {i + 1}. {t_.name}
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      {t_.qty} {t("dash.pieces")} â€¢ <b className="text-zinc-900 dark:text-zinc-100">{fmtRs(t_.amount)}</b>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 border-t border-zinc-100 pt-2 text-xs text-zinc-500 dark:border-zinc-800">
              {t("dash.profitCalc", {
                gross: fmtRs(db.sales.reduce((s, x) => s + (x.total - saleCost(x)), 0)),
                exp: fmtRs(totalExpenses),
                profit: fmtRs(profit),
              })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

