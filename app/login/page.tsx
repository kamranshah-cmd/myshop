"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import LoginView from "@/components/LoginView";
import { useShop } from "@/lib/shop-provider";

export default function LoginPage() {
  const { session, handleLogin } = useShop();
  const router = useRouter();

  useEffect(() => {
    if (session) router.replace("/dashboard");
  }, [session, router]);

  return (
    <div className="flex min-h-dvh items-center justify-center px-4">
      <LoginView onLogin={handleLogin} />
    </div>
  );
}
