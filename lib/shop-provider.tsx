"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type {
  Customer,
  Expense,
  LedgerInput,
  Product,
  Purchase,
  PurchaseInput,
  Sale,
  SaleInput,
  ShopDB,
  Supplier,
} from "@/lib/shop";
import { emptyDB, seedDB, STORAGE_KEY, supplierBalance, todayStr, uid } from "@/lib/shop";
import type { Session, ShopUser } from "@/lib/auth";
import { clearSession, loadSession, saveSession } from "@/lib/auth";

export interface ShopContextValue {
  db: ShopDB;
  setDb: React.Dispatch<React.SetStateAction<ShopDB>>;
  session: Session | null;
  addProduct: (p: Omit<Product, "id">) => void;
  updateProduct: (id: string, p: Omit<Product, "id">) => void;
  deleteProduct: (id: string) => void;
  addCustomer: (c: Omit<Customer, "id">) => void;
  updateCustomer: (id: string, c: Omit<Customer, "id">) => void;
  deleteCustomer: (id: string) => void;
  addSupplier: (s: Omit<Supplier, "id">) => void;
  updateSupplier: (id: string, s: Omit<Supplier, "id">) => void;
  deleteSupplier: (id: string) => void;
  createSale: (input: SaleInput) => Sale;
  deleteSale: (id: string) => void;
  createPurchase: (input: PurchaseInput) => Purchase;
  deletePurchase: (id: string) => void;
  paySupplier: (supplierId: string, amount: number) => void;
  addLedgerEntry: (input: LedgerInput) => void;
  addExpense: (e: Omit<Expense, "id">) => void;
  updateExpense: (id: string, e: Omit<Expense, "id">) => void;
  deleteExpense: (id: string) => void;
  handleLogin: (user: ShopUser) => void;
  handleLogout: () => void;
}

const ShopContext = createContext<ShopContextValue | null>(null);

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

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<ShopDB>(loadInitialDB);
  const [session, setSession] = useState<Session | null>(loadSession);

  // Har change par localStorage mein save karo
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      /* storage full ho to ignore */
    }
  }, [db]);

  // ---------- Products ----------
  const addProduct = (p: Omit<Product, "id">) =>
    setDb((d) => ({ ...d, products: [...d.products, { ...p, id: uid() }] }));
  const updateProduct = (id: string, p: Omit<Product, "id">) =>
    setDb((d) => ({ ...d, products: d.products.map((x) => (x.id === id ? { ...x, ...p } : x)) }));
  const deleteProduct = (id: string) =>
    setDb((d) => ({ ...d, products: d.products.filter((x) => x.id !== id) }));

  // ---------- Customers ----------
  const addCustomer = (c: Omit<Customer, "id">) =>
    setDb((d) => ({ ...d, customers: [...d.customers, { ...c, id: uid() }] }));
  const updateCustomer = (id: string, c: Omit<Customer, "id">) =>
    setDb((d) => ({ ...d, customers: d.customers.map((x) => (x.id === id ? { ...x, ...c } : x)) }));
  const deleteCustomer = (id: string) =>
    setDb((d) => ({
      ...d,
      customers: d.customers.filter((x) => x.id !== id),
      ledger: d.ledger.filter((e) => !(e.partyType === "customer" && e.partyId === id)),
    }));

  // ---------- Suppliers ----------
  const addSupplier = (s: Omit<Supplier, "id">) =>
    setDb((d) => ({ ...d, suppliers: [...d.suppliers, { ...s, id: uid() }] }));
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
          ? [...d.ledger, { id: uid(), date: input.date, partyType: "customer", partyId: customer.id, partyName: customer.name, type: "Udhaar", amount: remaining, note: `Sale ${invoice} — udhaar`, refId: sale.id }]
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
      ledger: [
        ...d.ledger,
        {
          id: uid(),
          date: todayStr(),
          partyType: "supplier",
          partyId: supplierId,
          partyName: supplier.name,
          type: "Payment",
          amount: amt > 0 ? amt : amount,
          note: "Supplier ko payment diya",
        },
      ],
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

  function handleLogin(user: ShopUser) {
    setSession(saveSession(user));
  }

  function handleLogout() {
    clearSession();
    setSession(null);
  }

  const value = {
    db,
    setDb,
    session,
    addProduct,
    updateProduct,
    deleteProduct,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    createSale,
    deleteSale,
    createPurchase,
    deletePurchase,
    paySupplier,
    addLedgerEntry,
    addExpense,
    updateExpense,
    deleteExpense,
    handleLogin,
    handleLogout,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop(): ShopContextValue {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside ShopProvider");
  return ctx;
}
