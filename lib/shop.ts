// ---------- Types ----------

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  purchasePrice: number;
  salePrice: number;
  stock: number;
  unit: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  company: string;
}

export interface LineItem {
  productId: string;
  name: string;
  qty: number;
  price: number; // sale price (for sales) / purchase price (for purchases)
  purchasePrice: number; // cost price snapshot (for profit calc)
}

export type PaymentType = "Cash" | "Udhaar" | "Partial";

export interface Sale {
  id: string;
  invoice: string;
  date: string; // YYYY-MM-DD
  customerId: string | null;
  customerName: string;
  items: LineItem[];
  discount: number;
  total: number; // after discount
  paid: number;
  paymentType: PaymentType;
}

export interface Purchase {
  id: string;
  invoice: string;
  date: string;
  supplierId: string | null;
  supplierName: string;
  items: LineItem[];
  total: number;
  paid: number;
  paymentType: PaymentType;
}

// Udhaar khata ledger — customer aur supplier dono ke liye
export interface LedgerEntry {
  id: string;
  date: string;
  partyType: "customer" | "supplier";
  partyId: string;
  partyName: string;
  type: "Udhaar" | "Payment"; // Udhaar = dena/udhaar liya, Payment = paisa jama
  amount: number;
  note: string;
  refId?: string;
}

export interface Expense {
  id: string;
  date: string;
  category: string;
  amount: number;
  note: string;
}

export interface ShopDB {
  products: Product[];
  customers: Customer[];
  suppliers: Supplier[];
  sales: Sale[];
  purchases: Purchase[];
  ledger: LedgerEntry[];
  expenses: Expense[];
  counters: { sale: number; purchase: number };
}

// ---------- Helpers ----------

let counter = 0;
export function uid(): string {
  counter += 1;
  return `${Date.now().toString(36)}-${counter.toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function todayStr(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function fmtRs(n: number): string {
  return "Rs. " + Math.round(n).toLocaleString("en-PK");
}

export function fmtDate(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export const EXPENSE_CATEGORIES = [
  "Kirya (Rent)",
  "Bijli / Gas",
  "Petrol / Diesel",
  "Staff Salary",
  "Chai / Pani",
  "Repair / Maintenance",
  "Mobile / Internet",
  "Packing / Bags",
  "Doosra Kharcha",
];

export const PRODUCT_CATEGORIES = [
  "Kirana",
  "Drinks",
  "Snacks",
  "Cosmetics",
  "Household",
  "Electronics",
  "Doosra",
];

// ---------- Calculations ----------

/** Customer ka kul udhaar bacha hua (positive = lena hai) */
export function customerBalance(db: ShopDB, customerId: string): number {
  return db.ledger
    .filter((e) => e.partyType === "customer" && e.partyId === customerId)
    .reduce((s, e) => s + (e.type === "Udhaar" ? e.amount : -e.amount), 0);
}

/** Supplier ko dena bacha hua (positive = dena hai) */
export function supplierBalance(db: ShopDB, supplierId: string): number {
  const fromPurchases = db.purchases
    .filter((p) => p.supplierId === supplierId)
    .reduce((s, p) => s + (p.total - p.paid), 0);
  const payments = db.ledger
    .filter((e) => e.partyType === "supplier" && e.partyId === supplierId && e.type === "Payment")
    .reduce((s, e) => s + e.amount, 0);
  return fromPurchases - payments;
}

export function totalReceivable(db: ShopDB): number {
  return db.customers.reduce((s, c) => s + Math.max(0, customerBalance(db, c.id)), 0);
}

export function totalPayable(db: ShopDB): number {
  return db.suppliers.reduce((s, sp) => s + Math.max(0, supplierBalance(db, sp.id)), 0);
}

export function saleCost(sale: Sale): number {
  return sale.items.reduce((s, i) => s + i.qty * i.purchasePrice, 0);
}

export function totalProfit(db: ShopDB): number {
  const gross = db.sales.reduce((s, sale) => s + (sale.total - saleCost(sale)), 0);
  const expenses = db.expenses.reduce((s, e) => s + e.amount, 0);
  return gross - expenses;
}

export function stockValue(db: ShopDB): number {
  return db.products.reduce((s, p) => s + p.stock * p.purchasePrice, 0);
}

export function lowStockProducts(db: ShopDB, threshold = 5): Product[] {
  return db.products.filter((p) => p.stock <= threshold);
}

// ---------- Seed data (pehli dafa khulne par sample data) ----------

function daysAgoISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function emptyDB(): ShopDB {
  return {
    products: [],
    customers: [],
    suppliers: [],
    sales: [],
    purchases: [],
    ledger: [],
    expenses: [],
    counters: { sale: 0, purchase: 0 },
  };
}

export function seedDB(): ShopDB {
  const products: Product[] = [
    { id: "p1", name: "Basmati Chawal 5kg", sku: "KR-001", category: "Kirana", purchasePrice: 950, salePrice: 1100, stock: 24, unit: "Bag" },
    { id: "p2", name: "Dal Mash 1kg", sku: "KR-002", category: "Kirana", purchasePrice: 320, salePrice: 380, stock: 40, unit: "Kg" },
    { id: "p3", name: "Cheeni 1kg", sku: "KR-003", category: "Kirana", purchasePrice: 145, salePrice: 165, stock: 3, unit: "Kg" },
    { id: "p4", name: "Atta 10kg", sku: "KR-004", category: "Kirana", purchasePrice: 1350, salePrice: 1500, stock: 18, unit: "Bag" },
    { id: "p5", name: "Coca Cola 1.5L", sku: "DR-001", category: "Drinks", purchasePrice: 160, salePrice: 200, stock: 60, unit: "Bottle" },
    { id: "p6", name: "Pakola Milk 1L", sku: "DR-002", category: "Drinks", purchasePrice: 240, salePrice: 280, stock: 35, unit: "Pack" },
    { id: "p7", name: "Slanty Chips", sku: "SN-001", category: "Snacks", purchasePrice: 45, salePrice: 60, stock: 120, unit: "Pack" },
    { id: "p8", name: "Super Biscuit Large", sku: "SN-002", category: "Snacks", purchasePrice: 70, salePrice: 90, stock: 4, unit: "Pack" },
    { id: "p9", name: "Surf Excel 1kg", sku: "HH-001", category: "Household", purchasePrice: 520, salePrice: 610, stock: 22, unit: "Pack" },
    { id: "p10", name: "Chai Patti 500g", sku: "KR-005", category: "Kirana", purchasePrice: 780, salePrice: 900, stock: 15, unit: "Pack" },
  ];

  const customers: Customer[] = [
    { id: "c1", name: "Ahmed Khan", phone: "0300-1234567", address: "Main Bazaar Road" },
    { id: "c2", name: "Fatima Bibi", phone: "0345-9876543", address: "Gali No. 4, Mohalla Rehman" },
    { id: "c3", name: "Usman Ali", phone: "0321-5551234", address: "Chowk Wala Mohalla" },
  ];

  const suppliers: Supplier[] = [
    { id: "s1", name: "Shahid Traders", phone: "0301-2223344", company: "Shahid Wholesale" },
    { id: "s2", name: "Malik Foods", phone: "0333-4445566", company: "Malik Foods (Pvt) Ltd" },
  ];

  const sales: Sale[] = [
    {
      id: "sale-seed-1",
      invoice: "SALE-001",
      date: daysAgoISO(1),
      customerId: "c1",
      customerName: "Ahmed Khan",
      items: [
        { productId: "p2", name: "Dal Mash 1kg", qty: 2, price: 380, purchasePrice: 320 },
        { productId: "p5", name: "Coca Cola 1.5L", qty: 3, price: 200, purchasePrice: 160 },
      ],
      discount: 0,
      total: 1360,
      paid: 0,
      paymentType: "Udhaar",
    },
    {
      id: "sale-seed-2",
      invoice: "SALE-002",
      date: daysAgoISO(0),
      customerId: null,
      customerName: "Cash Sale",
      items: [
        { productId: "p7", name: "Slanty Chips", qty: 5, price: 60, purchasePrice: 45 },
        { productId: "p8", name: "Super Biscuit Large", qty: 2, price: 90, purchasePrice: 70 },
      ],
      discount: 0,
      total: 480,
      paid: 480,
      paymentType: "Cash",
    },
  ];

  const purchases: Purchase[] = [
    {
      id: "pur-seed-1",
      invoice: "PUR-001",
      date: daysAgoISO(3),
      supplierId: "s1",
      supplierName: "Shahid Traders",
      items: [{ productId: "p1", name: "Basmati Chawal 5kg", qty: 10, price: 950, purchasePrice: 950 }],
      total: 9500,
      paid: 5000,
      paymentType: "Partial",
    },
  ];

  const ledger: LedgerEntry[] = [
    {
      id: "led-seed-1",
      date: daysAgoISO(1),
      partyType: "customer",
      partyId: "c1",
      partyName: "Ahmed Khan",
      type: "Udhaar",
      amount: 1360,
      note: "Sale SALE-001 — udhaar",
      refId: "sale-seed-1",
    },
    {
      id: "led-seed-2",
      date: daysAgoISO(2),
      partyType: "customer",
      partyId: "c2",
      partyName: "Fatima Bibi",
      type: "Udhaar",
      amount: 2500,
      note: "Purana udhaar",
    },
    {
      id: "led-seed-3",
      date: daysAgoISO(1),
      partyType: "customer",
      partyId: "c2",
      partyName: "Fatima Bibi",
      type: "Payment",
      amount: 1000,
      note: "Payment jama",
    },
  ];

  const expenses: Expense[] = [
    { id: "exp-seed-1", date: daysAgoISO(1), category: "Chai / Pani", amount: 300, note: "Dukan chai kharcha" },
    { id: "exp-seed-2", date: daysAgoISO(4), category: "Petrol / Diesel", amount: 2000, note: "Supplier se saman laya" },
  ];

  return {
    products,
    customers,
    suppliers,
    sales,
    purchases,
    ledger,
    expenses,
    counters: { sale: 3, purchase: 2 },
  };
}

export const STORAGE_KEY = "myshop-db-v1";

// ---------- Create inputs (views se ShopApp ko) ----------

export interface SaleInput {
  date: string;
  customerId: string | null;
  items: LineItem[];
  discount: number;
  total: number;
  paid: number;
  paymentType: PaymentType;
}

export interface PurchaseInput {
  date: string;
  supplierId: string | null;
  items: LineItem[];
  total: number;
  paid: number;
  paymentType: PaymentType;
}

export interface PaymentInput {
  date: string;
  partyType: "customer" | "supplier";
  partyId: string;
  amount: number;
  note: string;
}

export interface LedgerInput {
  date: string;
  partyType: "customer" | "supplier";
  partyId: string;
  type: "Udhaar" | "Payment";
  amount: number;
  note: string;
}
