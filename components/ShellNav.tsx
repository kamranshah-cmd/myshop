"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useShop } from "@/lib/shop-provider";
import { useLang } from "@/lib/i18n";
import { LanguageToggle } from "@/lib/i18n";

type NavItem = { href: string; labelKey: string; icon: string };

const NAV: NavItem[] = [
  { href: "/dashboard", labelKey: "nav.dashboard", icon: "📊" },
  { href: "/sales", labelKey: "nav.sales", icon: "🧾" },
  { href: "/purchase", labelKey: "nav.purchase", icon: "🚚" },
  { href: "/products", labelKey: "nav.products", icon: "📦" },
  { href: "/customers", labelKey: "nav.customers", icon: "👥" },
  { href: "/suppliers", labelKey: "nav.suppliers", icon: "🏭" },
  { href: "/udhaar", labelKey: "nav.udhaar", icon: "📒" },
  { href: "/kharcha", labelKey: "nav.kharcha", icon: "💸" },
];

export default function ShellNav() {
  const { db, session, handleLogout } = useShop();
  const { t } = useLang();
  const pathname = usePathname();
  const lowStockCount = db.products.filter((p) => p.stock <= 5).length;

  return (
    <div className="sticky top-0 z-40 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
      <div className="mx-auto w-full max-w-6xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 sm:flex-nowrap">
        <Link href="/dashboard" className="flex items-center gap-2">
          <p className="text-xl font-black text-zinc-900 dark:text-zinc-50">
            My<span className="text-slate-600 dark:text-slate-400">Shop</span> <span aria-hidden>🏪</span>
          </p>
        </Link>
        <nav className="flex-1 flex flex-wrap gap-1 sm:ml-6">
          {NAV.map((n) => {
            const active = pathname === n.href;
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold whitespace-nowrap transition ${active ? "bg-slate-800 text-white" : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"}`}
              >
                {n.icon} {t(n.labelKey)}
                {n.href === "/products" && lowStockCount > 0 && (
                  <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white">{lowStockCount}</span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <LanguageToggle className="!border-zinc-200 !bg-white !text-zinc-900" />
          {session ? (
            <>
              <span className="hidden sm:block truncate text-xs text-zinc-500 dark:text-zinc-400">
                @{session.username}
              </span>
              <button
                onClick={handleLogout}
                className="rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-100 dark:border-red-900 dark:bg-red-900/20 dark:text-red-300"
                title="Logout"
              >
                🚪 {t("app.logout")}
              </button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
