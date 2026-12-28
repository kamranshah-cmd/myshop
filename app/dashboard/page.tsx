"use client";

import { useState } from "react";

import DashboardView from "@/components/DashboardView";
import { emptyDB, seedDB } from "@/lib/shop";
import { useShop } from "@/lib/shop-provider";

export default function DashboardPage() {
  const { db, setDb } = useShop();
  const [confirmReset, setConfirmReset] = useState(false);

  function resetAll(seed: boolean) {
    setDb(seed ? seedDB() : emptyDB());
    setConfirmReset(false);
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <DashboardView db={db} />
      <p className="mt-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
        <button onClick={() => setConfirmReset(true)} className="font-semibold hover:text-red-500 underline">
          ↺ Data Reset (sample / empty)
        </button>
        • MyShop
      </p>
      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setConfirmReset(false)} />
          <div className="relative w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl dark:bg-zinc-900">
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">Reset Data?</h3>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
              All current data (products, sales, udhaar, kharcha) will be deleted. Which option do you want?
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <button onClick={() => resetAll(true)} className="rounded-lg bg-slate-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-slate-900">
                Restore Sample Data (demo)
              </button>
              <button onClick={() => resetAll(false)} className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700">
                Clear Everything (fresh start)
              </button>
              <button onClick={() => setConfirmReset(false)} className="rounded-lg border border-zinc-200 px-4 py-2.5 text-sm font-bold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200">
                Cancel — Keep Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
