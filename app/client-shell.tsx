"use client";

import { useEffect } from "react";

import ShellNav from "@/components/ShellNav";
import { ShopProvider } from "@/lib/shop-provider";
import { LangContext, useLangState } from "@/lib/i18n";

export default function ClientShell({ children }: { children: React.ReactNode }) {
  const langCtx = useLangState();

  useEffect(() => {
    document.documentElement.dir = langCtx.lang === "ur" ? "rtl" : "ltr";
    document.documentElement.lang = langCtx.lang;
    document.body.classList.toggle("lang-ur", langCtx.lang === "ur");
  }, [langCtx.lang]);

  return (
    <ShopProvider>
      <LangContext.Provider value={langCtx}>
        <ShellNav />
        <main className="flex-1">{children}</main>
      </LangContext.Provider>
    </ShopProvider>
  );
}
