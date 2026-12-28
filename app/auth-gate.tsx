"use client";

import { useShop } from "@/lib/shop-provider";
import LoginView from "@/components/LoginView";

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const { session, handleLogin } = useShop();
  if (!session) {
    return (
      <div className="flex min-h-dvh items-center justify-center px-4">
        <LoginView onLogin={handleLogin} />
      </div>
    );
  }
  return <>{children}</>;
}
