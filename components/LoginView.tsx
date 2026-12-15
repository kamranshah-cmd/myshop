"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import type { ShopUser } from "@/lib/auth";
import { createUser, DEFAULT_PASSWORD, DEFAULT_USERNAME, findUser, usernameTaken } from "@/lib/auth";
import { LanguageToggle, useLang } from "@/lib/i18n";
import { btnPrimary, btnSecondary, Field, inputCls } from "./ui";

export default function LoginView({ onLogin }: { onLogin: (user: ShopUser) => void }) {
  const { t } = useLang();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function switchMode(next: "login" | "register") {
    setMode(next);
    setError("");
    setNotice("");
  }

  function handleLogin(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password) {
      setError(t("login.errRequired"));
      return;
    }
    const user = findUser(username, password);
    if (!user) {
      setError(t("login.errWrong"));
      return;
    }
    onLogin(user);
  }

  function handleRegister(e: FormEvent) {
    e.preventDefault();
    setError("");
    const name = displayName.trim();
    const uname = username.trim();
    if (!name || !uname || !password) {
      setError(t("login.errAllRequired"));
      return;
    }
    if (password.length < 4) {
      setError(t("login.errShort"));
      return;
    }
    if (usernameTaken(uname)) {
      setError(t("login.errTaken"));
      return;
    }
    const user = createUser(name, uname, password);
    onLogin(user);
  }

  function fillDemo() {
    setUsername(DEFAULT_USERNAME);
    setPassword(DEFAULT_PASSWORD);
    setError("");
    setNotice(t("login.demoFilled"));
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-gradient-to-br from-zinc-950 via-zinc-900 to-emerald-950 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <p className="text-5xl">🏪</p>
          <h1 className="mt-3 text-3xl font-black text-white">
            My<span className="text-emerald-400">Shop</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400">{t("login.subtitle")}</p>
          <div className="mt-4 flex justify-center">
            <LanguageToggle />
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-2xl dark:bg-zinc-900 sm:p-6">
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`rounded-lg py-2 text-sm font-bold transition ${mode === "login" ? "bg-emerald-600 text-white shadow" : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-300"}`}
            >
              🔐 {t("login.tabLogin")}
            </button>
            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`rounded-lg py-2 text-sm font-bold transition ${mode === "register" ? "bg-emerald-600 text-white shadow" : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-300"}`}
            >
              ➕ {t("login.tabRegister")}
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-300">
              ⚠️ {error}
            </div>
          )}
          {notice && !error && (
            <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-900/20 dark:text-emerald-300">
              ✅ {notice}
            </div>
          )}

          <form onSubmit={mode === "login" ? handleLogin : handleRegister} className="space-y-3">
            {mode === "register" && (
              <Field label={t("login.nameLabel")}>
                <input
                  autoFocus
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={t("login.namePh")}
                  className={inputCls}
                  autoComplete="name"
                />
              </Field>
            )}
            <Field label={t("login.username")}>
              <input
                autoFocus={mode === "login"}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={t("login.usernamePh")}
                className={inputCls}
                autoComplete="username"
              />
            </Field>
            <Field label={t("login.password")}>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`${inputCls} pr-16`}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md px-2 py-1 text-xs font-bold text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  {showPassword ? t("login.hide") : t("login.show")}
                </button>
              </div>
            </Field>

            <button type="submit" className={`${btnPrimary} w-full !py-2.5 !text-base`}>
              {mode === "login" ? <>🔐 {t("login.btnLogin")}</> : <>➕ {t("login.btnRegister")}</>}
            </button>
          </form>

          {mode === "login" && (
            <div className="mt-4 rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-4 py-3 text-center dark:border-zinc-700 dark:bg-zinc-800/50">
              <p className="text-xs font-bold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">{t("login.demoTitle")}</p>
              <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-200">
                {t("login.username")}: <b>{DEFAULT_USERNAME}</b> • {t("login.password")}: <b>{DEFAULT_PASSWORD}</b>
              </p>
              <button type="button" onClick={fillDemo} className={`${btnSecondary} mt-2 !py-1.5 !text-xs`}>
                {t("login.demoFill")}
              </button>
              <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">{t("login.demoHint")}</p>
            </div>
          )}
        </div>

        <p className="mt-4 text-center text-xs text-zinc-500">
          {t("login.footerNote")}
        </p>
      </div>
    </div>
  );
}
