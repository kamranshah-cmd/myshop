import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";

import DynamicShell from "./dynamic-shell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const nastaliqUrdu = Noto_Nastaliq_Urdu({
  variable: "--font-nastaliq",
  subsets: ["arabic"],
  weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
  title: "MyShop — Dukaan Ka Hisaab Kitab",
  description: "Sale, Purchase, Products, Customers, Suppliers, Udhaar Khata aur Kharcha — dukaan ka mukammal dashboard",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${nastaliqUrdu.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <DynamicShell>{children}</DynamicShell>
      </body>
    </html>
  );
}
