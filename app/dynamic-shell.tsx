"use client";

import dynamic from "next/dynamic";

const ClientShell = dynamic(() => import("./client-shell"), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-dvh items-center justify-center bg-zinc-50 dark:bg-zinc-950">
      <div className="text-center">
        <p className="text-4xl">🏪</p>
        <p className="mt-3 font-bold text-zinc-700 dark:text-zinc-300">MyShop khul raha hai... / مائی شاپ کھل رہا ہے...</p>
      </div>
    </div>
  ),
});

export default function DynamicShell({ children }: { children: React.ReactNode }) {
  return <ClientShell>{children}</ClientShell>;
}
