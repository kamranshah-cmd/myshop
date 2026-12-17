"use client";

import { createContext, useCallback, useContext, useState } from "react";

export type Lang = "en" | "ur";

const LANG_KEY = "myshop-lang-v1";

type Entry = { en: string; ur: string };
type Dict = Record<string, Entry>;

export const dict: Dict = {
  // ---------- Common ----------
  "common.date": { en: "Date", ur: "تاریخ" },
  "common.name": { en: "Name", ur: "نام" },
  "common.save": { en: "Save", ur: "محفوظ کریں" },
  "common.cancel": { en: "Cancel", ur: "منسوخ کریں" },
  "common.edit": { en: "Edit", ur: "ترمیم" },
  "common.delete": { en: "Delete", ur: "حذف کریں" },
  "common.yesDelete": { en: "Yes, Delete", ur: "ہاں، حذف کریں" },
  "common.no": { en: "No", ur: "نہیں" },
  "common.noKeep": { en: "No, Keep It", ur: "نہیں، رہنے دیں" },
  "common.action": { en: "Action", ur: "کارروائی" },
  "common.total": { en: "Total", ur: "کل" },
  "common.closeForm": { en: "Close Form", ur: "فارم بند کریں" },
  "common.phone": { en: "Phone", ur: "فون" },
  "common.phoneNumber": { en: "Phone Number", ur: "فون نمبر" },
  "common.amount": { en: "Amount", ur: "رقم" },
  "common.category": { en: "Category", ur: "زمرہ" },
  "common.stock": { en: "stock", ur: "اسٹاک" },

  // ---------- App shell ----------
  "app.tagline": { en: "Complete shop accounts in one place", ur: "دکان کا سارا حساب ایک جگہ" },
  "app.dataSaved": { en: "Data is saved in this computer (localStorage)", ur: "ڈیٹا اسی کمپیوٹر میں محفوظ ہوتا ہے" },
  "app.reset": { en: "Data Reset (sample / empty)", ur: "ڈیٹا ری سیٹ (نمونہ / خالی)" },
  "app.logout": { en: "Logout", ur: "لاگ آؤٹ" },
  "app.opening": { en: "MyShop is opening...", ur: "مائی شاپ کھل رہا ہے..." },
  "app.resetTitle": { en: "Reset Data?", ur: "ڈیٹا ری سیٹ کریں؟" },
  "app.resetBody": { en: "All current data (products, sales, udhaar, kharcha) will be deleted. Which option do you want?", ur: "موجودہ سارا ڈیٹا (اشیاء، فروخت، ادھار، خرچہ) حذف ہو جائے گا۔ کون سا آپشن چاہیے؟" },
  "app.resetSample": { en: "Restore Sample Data (demo)", ur: "نمونہ ڈیٹا واپس لائیں (ڈیمو)" },
  "app.resetEmpty": { en: "Clear Everything (fresh start)", ur: "سب خالی کر دیں (نئی شروعات)" },
  "app.resetCancel": { en: "Cancel — Keep Data", ur: "منسوخ — ڈیٹا رہنے دیں" },

  "nav.dashboard": { en: "Dashboard", ur: "ڈیش بورڈ" },
  "nav.sales": { en: "Sale", ur: "فروخت" },
  "nav.purchase": { en: "Purchase", ur: "خریداری" },
  "nav.products": { en: "Products", ur: "سامان" },
  "nav.customers": { en: "Customers", ur: "گاہک" },
  "nav.suppliers": { en: "Suppliers", ur: "اسپلائرز" },
  "nav.udhaar": { en: "Udhaar Khata", ur: "ادھار کھاتہ" },
  "nav.kharcha": { en: "Kharcha", ur: "خرچہ" },

  // ---------- Payment types ----------
  "pay.Cash": { en: "Cash", ur: "نقد" },
  "pay.Udhaar": { en: "Udhaar", ur: "ادھار" },
  "pay.Partial": { en: "Partial", ur: "جزوی" },

  // ---------- Login ----------
  "login.subtitle": { en: "Complete shop accounts in one place", ur: "دکان کا سارا حساب ایک جگہ" },
  "login.tabLogin": { en: "Login", ur: "لاگ اِن" },
  "login.tabRegister": { en: "New Account", ur: "نیا اکاؤنٹ" },
  "login.nameLabel": { en: "Your Name / Shop Name", ur: "آپ کا نام / دukan کا نام" },
  "login.namePh": { en: "e.g. Kamran — Kamran General Store", ur: "مثال: کامران — کامران جنرل اسٹور" },
  "login.username": { en: "Username", ur: "یوزر نیم" },
  "login.usernamePh": { en: "e.g. admin", ur: "مثال: admin" },
  "login.password": { en: "Password", ur: "پاس ورڈ" },
  "login.show": { en: "Show", ur: "دکھائیں" },
  "login.hide": { en: "Hide", ur: "چھپائیں" },
  "login.btnLogin": { en: "Login", ur: "لاگ اِن کریں" },
  "login.btnRegister": { en: "Create Account & Login", ur: "اکاؤنٹ بنا کر لاگ اِن کریں" },
  "login.demoTitle": { en: "First time? Demo Account", ur: "پہلی بار؟ نمونہ اکاؤنٹ" },
  "login.demoFill": { en: "Fill Demo Account", ur: "نمونہ اکاؤنٹ بھر دیں" },
  "login.demoHint": { en: "To create your own account click “New Account” above.", ur: "اپنا اکاؤنٹ بنانے کے لیے اوپر ‘نیا اکاؤنٹ’ پر کلک کریں۔" },
  "login.footerNote": { en: "Dashboard opens after login — Logout is at the bottom of the sidebar.", ur: "لاگ اِن کے بعد ڈیش بورڈ کھلتا ہے — لاگ آؤٹ سائیڈ بار کے نیچے ہے۔" },
  "login.errRequired": { en: "Username and password are both required.", ur: "یوزر نیم اور پاس ورڈ دونوں ضروری ہیں۔" },
  "login.errWrong": { en: "Wrong username or password. Please try again.", ur: "غلط یوزر نیم یا پاس ورڈ۔ دوبارہ کوشش کریں۔" },
  "login.errAllRequired": { en: "Name, username and password — all three are required.", ur: "نام، یوزر نیم اور پاس ورڈ — تینوں ضروری ہیں۔" },
  "login.errShort": { en: "Keep the password at least 4 characters.", ur: "پاس ورڈ کم از کم 4 حروف کا رکھیں۔" },
  "login.errTaken": { en: "This username already exists — try another one.", ur: "یہ یوزر نیم پہلے سے موجود ہے — دوسرا نام آزمائیں۔" },
  "login.demoFilled": { en: "Demo account filled — now press the Login button.", ur: "نمونہ اکاؤنٹ بھر دیا ہے — اب لاگ اِن بٹن دبائیں۔" },

  // ---------- Dashboard ----------
  "dash.hello": { en: "Assalam-o-Alaikum", ur: "السلام علیکم" },
  "dash.subtitle": { en: "Complete shop accounts at a glance", ur: "دکان کا سارا حساب ایک نظر میں" },
  "dash.newSale": { en: "+ New Sale", ur: "+ نئی فروخت" },
  "dash.newKharcha": { en: "+ Kharcha", ur: "+ خرچہ" },
  "dash.todaySales": { en: "Today's Sale", ur: "آج کی فروخت" },
  "dash.salesToday": { en: "sales today", ur: "فروخت آج" },
  "dash.totalSales": { en: "Total Sale", ur: "کل فروخت" },
  "dash.invoices": { en: "invoices", ur: "انوائسز" },
  "dash.profit": { en: "Profit", ur: "منافع" },
  "dash.profitSub": { en: "After deducting expenses", ur: "خرچہ نکالنے کے بعد" },
  "dash.totalKharcha": { en: "Total Kharcha", ur: "کل خرچہ" },
  "dash.entries": { en: "entries", ur: "اندراجات" },
  "dash.receivable": { en: "Udhaar to Receive", ur: "لینا ہے (ادھار)" },
  "dash.receivableSub": { en: "from customers", ur: "گاہکوں سے" },
  "dash.payable": { en: "Supplier Payable", ur: "دینا ہے (اسپلائر)" },
  "dash.payableSub": { en: "to suppliers", ur: "اسپلائرز کو" },
  "dash.stockValue": { en: "Stock Value", ur: "اسٹاک کی قیمت" },
  "dash.productsWord": { en: "products", ur: "اشیاء" },
  "dash.totalPurchase": { en: "Total Purchase", ur: "کل خریداری" },
  "dash.purchasesWord": { en: "purchases", ur: "خریداریاں" },
  "dash.last7": { en: "Last 7 Days Sale", ur: "پچھلے 7 دن کی فروخت" },
  "dash.last7Sub": { en: "Daily total sale (Rs.)", ur: "روزانہ کل فروخت (روپے)" },
  "dash.kharchaCat": { en: "Kharcha — By Category", ur: "خرچہ — زمرے کے مطابق" },
  "dash.kharchaCatSub": { en: "Where is the most money spent?", ur: "سب سے زیادہ خرچہ کس پر ہوتا ہے؟" },
  "dash.noKharcha": { en: "No expense recorded yet.", ur: "ابھی کوئی خرچہ درج نہیں ہوا۔" },
  "dash.recentSales": { en: "Latest Sales", ur: "آخری فروخت" },
  "dash.viewAll": { en: "View all →", ur: "سب دیکھیں →" },
  "dash.noSales": { en: "No sale recorded yet.", ur: "ابھی کوئی فروخت درج نہیں ہے۔" },
  "dash.lowStock": { en: "Low Stock Warning", ur: "اسٹاک ختم ہونے کی تنبیہ" },
  "dash.stockOk": { en: "All stock is fine ✅", ur: "سارا اسٹاک ٹھیک ہے ✅" },
  "dash.onlyLeft": { en: "Only {stock} {unit} left", ur: "صرف {stock} {unit} باقی" },
  "dash.topProducts": { en: "Best Selling Products", ur: "سب سے زیادہ بکنے والی اشیاء" },
  "dash.noTop": { en: "Sales will appear here.", ur: "فروخت کے بعد یہاں نظر آئے گا۔" },
  "dash.pieces": { en: "pcs", ur: "عدد" },
  "dash.profitCalc": { en: "Gross profit {gross} − Expenses {exp} = {profit}", ur: "خام منافع {gross} − خرچہ {exp} = {profit}" },

  // ---------- Products ----------
  "prod.title": { en: "Products 📦", ur: "سامان 📦" },
  "prod.subtitle": { en: "All shop items — stock, price and profit", ur: "دکان کا سارا سامان — اسٹاک، قیمت اور منافع" },
  "prod.new": { en: "+ New Product", ur: "+ نیا سامان" },
  "prod.searchPh": { en: "Search product or SKU...", ur: "سامان یا SKU تلاش کریں..." },
  "prod.thProduct": { en: "Product", ur: "سامان" },
  "prod.thPurchase": { en: "Purchase", ur: "خرید قیمت" },
  "prod.thSale": { en: "Sale Price", ur: "فروخت قیمت" },
  "prod.thStock": { en: "Stock", ur: "اسٹاک" },
  "prod.emptyTitle": { en: "No product found", ur: "کوئی سامان نہیں ملا" },
  "prod.emptyHint": { en: "Click '+ New Product' above to add your first item.", ur: "پہلا سامان شامل کرنے کے لیے اوپر '+ نیا سامان' پر کلک کریں۔" },
  "prod.sku": { en: "SKU / Code", ur: "SKU / کوڈ" },
  "prod.skuPh": { en: "e.g. KR-001 (leave empty for auto)", ur: "مثال: KR-001 (خالی چھوڑیں تو خود بن جائے گا)" },
  "prod.purchasePrice": { en: "Purchase Price (Rs.)", ur: "خرید قیمت (روپے)" },
  "prod.salePrice": { en: "Sale Price (Rs.)", ur: "فروخت قیمت (روپے)" },
  "prod.stockNow": { en: "Current Stock", ur: "موجودہ اسٹاک" },
  "prod.unit": { en: "Unit", ur: "اکائی" },
  "prod.namePh": { en: "e.g. Basmati Rice 5kg", ur: "مثال: باسمتی چاول 5 کلو" },
  "prod.formNew": { en: "Add New Product", ur: "نیا سامان شامل کریں" },
  "prod.formEdit": { en: "Edit Product", ur: "سامان میں ترمیم کریں" },
  "prod.deleteTitle": { en: "Delete Product?", ur: "سامان حذف کریں؟" },
  "prod.deleteBody": { en: "{name} ({sku}) will be deleted permanently. Old sales will not be affected.", ur: "{name} ({sku}) ہمیشہ کے لیے حذف ہو جائے گا۔ پرانی فروخت پر اثر نہیں پڑے گا۔" },
  "prod.marginOn": { en: "Profit on every sale:", ur: "فی فروخت منافع:" },

  // ---------- Customers ----------
  "cust.title": { en: "Customers 👥", ur: "گاہک 👥" },
  "cust.subtitle": { en: "Customers — name, number and udhaar balance", ur: "گاہک — نام، نمبر اور ادھار بیلنس" },
  "cust.new": { en: "+ New Customer", ur: "+ نیا گاہک" },
  "cust.searchPh": { en: "Search by name or number...", ur: "نام یا نمبر سے تلاش کریں..." },
  "cust.thAddress": { en: "Address", ur: "پتہ" },
  "cust.thBalance": { en: "Udhaar Balance", ur: "ادھار بیلنس" },
  "cust.lenaAmt": { en: "{amount} to receive", ur: "{amount} لینا ہے" },
  "cust.zyadaAmt": { en: "{amount} extra deposited", ur: "{amount} زیادہ جمع" },
  "cust.settled": { en: "Settled ✓", ur: "صاف حساب ✓" },
  "cust.khataBtn": { en: "📒 Khata", ur: "📒 کھاتہ" },
  "cust.emptyTitle": { en: "No customer found", ur: "کوئی گاہک نہیں ملا" },
  "cust.emptyHint": { en: "Click '+ New Customer' to add your first customer.", ur: "پہلا گاہک شامل کرنے کے لیے '+ نیا گاہک' پر کلک کریں۔" },
  "cust.formNew": { en: "Add New Customer", ur: "نیا گاہک شامل کریں" },
  "cust.formEdit": { en: "Edit Customer", ur: "گاہک میں ترمیم کریں" },
  "cust.namePh": { en: "e.g. Ahmed Khan", ur: "مثال: احمد خان" },
  "cust.addressPh": { en: "Area / Street", ur: "محلہ / گلی" },
  "cust.deleteTitle": { en: "Delete Customer?", ur: "گاہک حذف کریں؟" },
  "cust.deleteBody": { en: "{name} will be deleted. If udhaar is pending, clear the khata first.", ur: "{name} حذف ہو جائے گا۔ اگر ادھار باقی ہے تو پہلے کھاتہ صاف کریں۔" },

  // ---------- Suppliers ----------
  "sup.title": { en: "Suppliers 🚚", ur: "اسپلائرز 🚚" },
  "sup.subtitle": { en: "Wholesalers you buy goods from", ur: "تھوک فروش جن سے سامان خریدتے ہیں" },
  "sup.new": { en: "+ New Supplier", ur: "+ نیا اسپلائر" },
  "sup.searchPh": { en: "Search name, company or number...", ur: "نام، کمپنی یا نمبر تلاش کریں..." },
  "sup.thCompany": { en: "Company", ur: "کمپنی" },
  "sup.thPayable": { en: "Payable Left", ur: "باقی دینا" },
  "sup.denaAmt": { en: "{amount} payable", ur: "{amount} دینا ہے" },
  "sup.emptyTitle": { en: "No supplier found", ur: "کوئی اسپلائر نہیں ملا" },
  "sup.emptyHint": { en: "Click '+ New Supplier' to add your first supplier.", ur: "پہلا اسپلائر شامل کرنے کے لیے '+ نیا اسپلائر' پر کلک کریں۔" },
  "sup.formNew": { en: "Add New Supplier", ur: "نیا اسپلائر شامل کریں" },
  "sup.formEdit": { en: "Edit Supplier", ur: "اسپلائر میں ترمیم کریں" },
  "sup.namePh": { en: "e.g. Shahid Traders", ur: "مثال: شاہڈ ٹریڈرز" },
  "sup.company": { en: "Company / Shop", ur: "کمپنی / دukan" },
  "sup.companyPh": { en: "Wholesale name", ur: "تھوک کا نام" },
  "sup.deleteTitle": { en: "Delete Supplier?", ur: "اسپلائر حذف کریں؟" },
  "sup.deleteBody": { en: "{name} will be deleted.", ur: "{name} حذف ہو جائے گا۔" },

  // ---------- Sale ----------
  "sale.title": { en: "Sale 🧾", ur: "فروخت 🧾" },
  "sale.subtitle": { en: "Create a new sale — cash or on udhaar", ur: "نئی فروخت بنائیں — نقد یا ادھار پر" },
  "sale.newBtn": { en: "+ New Sale", ur: "+ نئی فروخت" },
  "sale.saved": { en: "Sale {invoice} saved — {total}", ur: "فروخت {invoice} محفوظ ہو گئی — {total}" },
  "sale.customer": { en: "Customer", ur: "گاہک" },
  "sale.cashSaleOpt": { en: "Cash Sale (walk-in customer)", ur: "نقد فروخت (عام گاہک)" },
  "sale.payment": { en: "Payment", ur: "ادائیگی" },
  "sale.udhaarNeedCustomer": { en: "Select a customer for udhaar", ur: "ادھار کے لیے گاہک منتخب کریں" },
  "sale.pickProducts": { en: "Add items (click)", ur: "سامان شامل کریں (کلک کریں)" },
  "sale.noProductsYet": { en: "First add items in Products.", ur: "پہلے سامان میں اشیاء شامل کریں۔" },
  "sale.thItem": { en: "Item", ur: "سامان" },
  "sale.thQty": { en: "Qty", ur: "مقدار" },
  "sale.thRate": { en: "Rate (Rs.)", ur: "نرخ (روپے)" },
  "sale.thAmount": { en: "Amount", ur: "رقم" },
  "sale.clickHint": { en: "Click a product above to add it to the sale.", ur: "فروخت میں شامل کرنے کے لیے اوپر سے سامان پر کلک کریں۔" },
  "sale.stockIs": { en: "stock is {stock}", ur: "اسٹاک {stock} ہے" },
  "sale.discount": { en: "Discount (Rs.)", ur: "رعایت (روپے)" },
  "sale.paidNow": { en: "Paid Now (Rs.)", ur: "ابھی دیا (روپے)" },
  "sale.subtotal": { en: "Subtotal", ur: "ذیلی کل" },
  "sale.discountMinus": { en: "− Discount {amount}", ur: "− رعایت {amount}" },
  "sale.cashWillGet": { en: "Cash to receive: {total}", ur: "نقد ملے گا: {total}" },
  "sale.fullUdhaar": { en: "Full amount to udhaar khata: {total}", ur: "پرا ادھار کھاتے میں جائے گا: {total}" },
  "sale.partialNote": { en: "Paid now: {paid} • Udhaar remaining: {left}", ur: "ابھی ملا: {paid} • باقی ادھار: {left}" },
  "sale.overStockWarn": { en: "Some items have low stock — fix the quantity or bring stock via Purchase first.", ur: "کچھ سامان کا اسٹاک کم ہے — مقدار ٹھیک کریں یا پہلے خریداری سے اسٹاک لائیں۔" },
  "sale.saveBtn": { en: "Save Sale ✓", ur: "فروخت محفوظ کریں ✓" },
  "sale.searchPh": { en: "Search invoice or customer...", ur: "انوائس یا گاہک تلاش کریں..." },
  "sale.emptyTitle": { en: "No sale record found", ur: "کوئی فروخت درج نہیں ملی" },
  "sale.emptyHint": { en: "Click '+ New Sale' to create your first sale.", ur: "پہلی فروخت بنانے کے لیے '+ نئی فروخت' پر کلک کریں۔" },
  "sale.thInvoice": { en: "Invoice", ur: "انوائس" },
  "sale.thPaidRecv": { en: "Received (Paid)", ur: "وصول شدہ" },
  "sale.thRemaining": { en: "Udhaar Remaining", ur: "باقی ادھار" },
  "sale.deleteTitle": { en: "Delete Sale?", ur: "فروخت حذف کریں؟" },
  "sale.deleteBody": { en: "Sale {invoice} ({total}) will be deleted, stock will be restored and the udhaar khata will be corrected.", ur: "فروخت {invoice} ({total}) حذف ہو جائے گی، اسٹاک واپس آ جائے گا اور ادھار کھاتہ بھی ٹھیک ہو جائے گا۔" },

  // ---------- Purchase ----------
  "pur.title": { en: "Purchase 🚚", ur: "خریداری 🚚" },
  "pur.subtitle": { en: "Buy goods from supplier — stock auto increases", ur: "اسپلائر سے سامان خریدیں — اسٹاک خود بڑھ جائے گا" },
  "pur.newBtn": { en: "+ New Purchase", ur: "+ نئی خریداری" },
  "pur.saved": { en: "Purchase {invoice} saved — stock updated ({total})", ur: "خریداری {invoice} محفوظ ہو گئی — اسٹاک اپڈیٹ ({total})" },
  "pur.supplier": { en: "Supplier", ur: "اسپلائر" },
  "pur.cashOpt": { en: "Cash Purchase (no supplier)", ur: "نقد خریداری (بغیر اسپلائر)" },
  "pur.udhaarNeedSupplier": { en: "Select a supplier for udhaar purchase", ur: "ادھار خریداری کے لیے اسפלائر منتخب کریں" },
  "pur.thPurchaseRate": { en: "Purchase Rate", ur: "خرید نرخ" },
  "pur.rateNote": { en: "Note: saving the purchase rate sets the product's new cost price.", ur: "نوٹ: خرید نرخ محفوظ کرنے سے سامان کی نئی خرید قیمت بن جائے گی۔" },
  "pur.clickHint": { en: "Click a product above to add it to the purchase.", ur: "خریداری میں شامل کرنے کے لیے اوپر سے سامان پر کلک کریں۔" },
  "pur.cashPaid": { en: "Cash paid: {total}", ur: "نقد دیا: {total}" },
  "pur.fullUdhaar": { en: "Full amount payable to supplier: {total}", ur: "پرا اسپلائر کو دینا: {total}" },
  "pur.partialNote": { en: "Paid now: {paid} • Remaining payable: {left}", ur: "ابھی دیا: {paid} • باقی دینا: {left}" },
  "pur.saveBtn": { en: "Save Purchase ✓", ur: "خریداری محفوظ کریں ✓" },
  "pur.searchPh": { en: "Search invoice or supplier...", ur: "انوائس یا اسپلائر تلاش کریں..." },
  "pur.emptyTitle": { en: "No purchase record found", ur: "کوئی خریداری درج نہیں ملی" },
  "pur.emptyHint": { en: "Click '+ New Purchase' to save your first purchase.", ur: "پہلی خریداری محفوظ کرنے کے لیے '+ نئی خریداری' پر کلک کریں۔" },
  "pur.thPaidGiven": { en: "Paid", ur: "دیا گیا" },
  "pur.thRemainingPayable": { en: "Payable Remaining", ur: "باقی دینا" },
  "pur.payBtn": { en: "Pay", ur: "ادائیگی کریں" },
  "pur.payTitle": { en: "Pay Supplier", ur: "اسپلائر کو ادائیگی کریں" },
  "pur.payLeft": { en: "{name} — payable remaining on this invoice: {left}", ur: "{name} — اس انوائس پر باقی دینا: {left}" },
  "pur.payAmountLabel": { en: "How much paid? (Rs.)", ur: "کتنے پیسے دیے؟ (روپے)" },
  "pur.payConfirm": { en: "Record Payment", ur: "ادائیگی درج کریں" },
  "pur.deleteTitle": { en: "Delete Purchase?", ur: "خریداری حذف کریں؟" },
  "pur.deleteBody": { en: "Purchase {invoice} ({total}) will be deleted and stock will decrease back.", ur: "خریداری {invoice} ({total}) حذف ہو جائے گی اور اسٹاک واپس کم ہو جائے گا۔" },
  "pur.costWord": { en: "cost", ur: "لاگت" },

  // ---------- Udhaar Khata ----------
  "ud.title": { en: "Udhaar Khata 📒", ur: "ادھار کھاتہ 📒" },
  "ud.subtitle": { en: "Who owes you and whom you owe — complete accounts", ur: "کس سے کتنا لینا ہے اور کس کو کتنا دینا ہے — مکمل کھاتہ" },
  "ud.receivableCard": { en: "Udhaar to Receive (Customers)", ur: "لینا ہے (گاہکوں سے ادھار)" },
  "ud.payableCard": { en: "Payable (Suppliers)", ur: "دینا ہے (اسپلائرز کو)" },
  "ud.fromCustomers": { en: "{n} customers", ur: "{n} گاہکوں سے" },
  "ud.toSuppliers": { en: "{n} suppliers", ur: "{n} اسپلائرز کو" },
  "ud.tabCustomer": { en: "👥 Customer Udhaar", ur: "👥 گاہک کا ادھار" },
  "ud.tabSupplier": { en: "🚚 Supplier Payable", ur: "🚚 اسپلائر کا دینا" },
  "ud.searchCustomer": { en: "Search customer...", ur: "گاہک تلاش کریں..." },
  "ud.searchSupplier": { en: "Search supplier...", ur: "اسپلائر تلاش کریں..." },
  "ud.noCustomers": { en: "No customer", ur: "کوئی گاہک نہیں" },
  "ud.noCustomersHint": { en: "Add customers from the Customers page.", ur: "گاہکوں کے صفحے سے گاہک شامل کریں۔" },
  "ud.noSuppliers": { en: "No supplier", ur: "کوئی اسپلائر نہیں" },
  "ud.noSuppliersHint": { en: "Add suppliers from the Suppliers page.", ur: "اسپلائرز کے صفحے سے اسپلائر شامل کریں۔" },
  "ud.pickCustomerTitle": { en: "Select a customer", ur: "گاہک منتخب کریں" },
  "ud.pickCustomerSub": { en: "His/her complete udhaar khata will open here.", ur: "اس کا مکمل ادھار کھاتہ یہاں کھل جائے گا۔" },
  "ud.pickSupplierTitle": { en: "Select a supplier", ur: "اسپلائر منتخب کریں" },
  "ud.pickSupplierSub": { en: "All his purchases and payable will show here.", ur: "اس کی تمام خریداریاں اور دینا یہاں نظر آئے گا۔" },
  "ud.baqiUdhaar": { en: "Udhaar remaining:", ur: "باقی ادھار:" },
  "ud.jamaBtn": { en: "💰 Record Payment", ur: "💰 جمع کریں" },
  "ud.udhaarDoBtn": { en: "📝 Give Udhaar", ur: "📝 ادھار دیں" },
  "ud.thDetail": { en: "Details", ur: "تفصیل" },
  "ud.thUdhaarPlus": { en: "Udhaar (+)", ur: "ادھار (+)" },
  "ud.thJamaMinus": { en: "Payment (−)", ur: "جمع (−)" },
  "ud.thBalance": { en: "Balance Remaining", ur: "باقی بیلنس" },
  "ud.noEntries": { en: "No udhaar record for this customer yet.", ur: "اس گاہک کا کوئی ادھار ریکارڈ ابھی نہیں ہے۔" },
  "ud.totalPayableLeft": { en: "Total payable remaining:", ur: "کل باقی دینا:" },
  "ud.denaDoBtn": { en: "💸 Pay Now", ur: "💸 دینا دیں" },
  "ud.thInvoiceTotal": { en: "Invoice Total", ur: "انوائس کل" },
  "ud.thPaid": { en: "Paid", ur: "دیا" },
  "ud.thRemaining": { en: "Remaining", ur: "باقی" },
  "ud.purchaseWord": { en: "Purchase", ur: "خریداری" },
  "ud.clearBadge": { en: "Clear ✓", ur: "صاف ✓" },
  "ud.paymentRow": { en: "Payment given: {amount}", ur: "ادائیگی کی گئی: {amount}" },
  "ud.supplierNote": { en: "Note: payments above are deducted from the total payable — adjusted against any purchase.", ur: "نوٹ: اوپر کی ادائیگی کل دینے سے منہا ہوتی ہے — کسی بھی خریداری کے خلاف ایڈجسٹ ہو جاتی ہے۔" },
  "ud.noRecord": { en: "No record found.", ur: "کوئی ریکارڈ نہیں ملا۔" },
  "ud.entryPayCustomer": { en: "Record Payment — Receiving", ur: "جمع کریں — ادائیگی لینا" },
  "ud.entryPaySupplier": { en: "Pay — Payment to Supplier", ur: "دینا دیں — اسپلائر کو ادائیگی" },
  "ud.entryUdhaarTitle": { en: "Give Udhaar — Write in Khata", ur: "ادھار دیں — کھاتے میں لکھیں" },
  "ud.entrySubPay": { en: "{name} — money will be deposited", ur: "{name} — رقم جمع ہو گی" },
  "ud.entrySubUdhaar": { en: "{name} — udhaar will increase", ur: "{name} — ادھار بڑھے گا" },
  "ud.amountLabel": { en: "Amount (Rs.) *", ur: "رقم (روپے) *" },
  "ud.noteLabel": { en: "Note / Details", ur: "نوٹ / تفصیل" },
  "ud.notePhPay": { en: "e.g. Cash payment received", ur: "مثال: نقد ادائیگی ملی" },
  "ud.notePhUdhaar": { en: "e.g. Old udhaar", ur: "مثال: پرانا ادھار" },
  "ud.defaultPayNote": { en: "Payment received", ur: "ادائیگی وصول ہوئی" },
  "ud.defaultUdhaarNote": { en: "Udhaar given", ur: "ادھار دیا گیا" },
  "ud.savedPay": { en: "{amount} deposited from {name}", ur: "{name} سے {amount} جمع ہو گیا" },
  "ud.savedUdhaar": { en: "{amount} udhaar given to {name}", ur: "{name} کو {amount} ادھار دیا گیا" },

  // ---------- Kharcha ----------
  "kh.title": { en: "Kharcha 💸", ur: "خرچہ 💸" },
  "kh.subtitle": { en: "Daily shop expenses — rent, electricity, petrol, chai pani etc.", ur: "دukan کا روزانہ خرچہ — کرایہ، بجلی، پیٹرول، چائے پانی وغیرہ" },
  "kh.new": { en: "+ New Kharcha", ur: "+ نیا خرچہ" },
  "kh.today": { en: "Today's Kharcha", ur: "آج کا خرچہ" },
  "kh.month": { en: "This Month", ur: "اس مہینے کا" },
  "kh.kul": { en: "Total Kharcha", ur: "کل خرچہ" },
  "kh.filterRemove": { en: "✕ Remove filter", ur: "✕ فلٹر ہٹائیں" },
  "kh.searchPh": { en: "Search kharcha (note/category)...", ur: "خرچے کی تلاش کریں (نوٹ/زمرہ)..." },
  "kh.emptyTitle": { en: "No kharcha found", ur: "کوئی خرچہ نہیں ملا" },
  "kh.emptyHint": { en: "Click '+ New Kharcha' to write today's expense.", ur: "آج کا خرچہ لکھنے کے لیے '+ نیا خرچہ' پر کلک کریں۔" },
  "kh.thNote": { en: "Details (Note)", ur: "تفصیل (نوٹ)" },
  "kh.formNew": { en: "Write New Kharcha", ur: "نیا خرچہ لکھیں" },
  "kh.formEdit": { en: "Edit Kharcha", ur: "خرچے میں ترمیم کریں" },
  "kh.amountLabel": { en: "Amount (Rs.) *", ur: "رقم (روپے) *" },
  "kh.notePh": { en: "e.g. Electricity bill paid", ur: "مثال: بجلی کا بل Bhara" },
  "kh.deleteTitle": { en: "Delete Kharcha?", ur: "خرچہ حذف کریں؟" },
  "kh.deleteBody": { en: "{cat} — {amount} ({date}) will be deleted.", ur: "{cat} — {amount} ({date}) حذف ہو جائے گا۔" },

  // ---------- Stored category / unit labels (display only) ----------
  "cat.kirya": { en: "Kirya (Rent)", ur: "کرایہ" },
  "cat.bijli": { en: "Bijli / Gas", ur: "بجلی / گیس" },
  "cat.petrol": { en: "Petrol / Diesel", ur: "پیٹرول / ڈیزل" },
  "cat.salary": { en: "Staff Salary", ur: "ملازمین کی تنخواہ" },
  "cat.chai": { en: "Chai / Pani", ur: "چائے / پانی" },
  "cat.repair": { en: "Repair / Maintenance", ur: "مرمت / دیکھ بھال" },
  "cat.mobile": { en: "Mobile / Internet", ur: "موبائل / انٹرنیٹ" },
  "cat.packing": { en: "Packing / Bags", ur: "پیکنگ / تھیلیاں" },
  "cat.other": { en: "Other Kharcha", ur: "دوسرا خرچہ" },

  "pcat.kirana": { en: "Kirana", ur: "کریانہ" },
  "pcat.drinks": { en: "Drinks", ur: "مشروبات" },
  "pcat.snacks": { en: "Snacks", ur: "اسنیکس" },
  "pcat.cosmetics": { en: "Cosmetics", ur: "خوبصورتی" },
  "pcat.household": { en: "Household", ur: "گھریلو سامان" },
  "pcat.electronics": { en: "Electronics", ur: "الیکٹرانکس" },
  "pcat.other": { en: "Other", ur: "دوسرا" },

  "unit.Piece": { en: "Piece", ur: "عدد" },
  "unit.Pack": { en: "Pack", ur: "پیکٹ" },
  "unit.Kg": { en: "Kg", ur: "کلو" },
  "unit.Bag": { en: "Bag", ur: "بیگ" },
  "unit.Bottle": { en: "Bottle", ur: "بوتل" },
  "unit.Liter": { en: "Liter", ur: "لیٹر" },
  "unit.Dozen": { en: "Dozen", ur: "درجن" },
  "unit.Box": { en: "Box", ur: "ڈبہ" },
};

export type TFunction = (key: string, params?: Record<string, string | number>) => string;

export interface LangContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggle: () => void;
  t: TFunction;
}

const defaultValue: LangContextValue = {
  lang: "en",
  setLang: () => {},
  toggle: () => {},
  t: (key) => dict[key]?.en ?? key,
};

export const LangContext = createContext<LangContextValue>(defaultValue);

export function useLang(): LangContextValue {
  return useContext(LangContext);
}

export function useLangState(): LangContextValue {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      return localStorage.getItem(LANG_KEY) === "ur" ? "ur" : "en";
    } catch {
      return "en";
    }
  });

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(LANG_KEY, l);
      document.documentElement.lang = l === "ur" ? "ur" : "en";
    } catch {
      /* ignore */
    }
  }, []);

  const toggle = useCallback(() => {
    setLang(lang === "ur" ? "en" : "ur");
  }, [lang, setLang]);

  const t = useCallback<TFunction>(
    (key, params) => {
      const entry = dict[key];
      let s = entry ? entry[lang] : key;
      if (params) {
        for (const [k, v] of Object.entries(params)) {
          s = s.replaceAll(`{${k}}`, String(v));
        }
      }
      return s;
    },
    [lang]
  );

  return { lang, setLang, toggle, t };
}

export function LanguageToggle({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLang();
  return (
    <div
      className={`inline-flex overflow-hidden rounded-full border border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900 ${className}`}
      role="group"
      aria-label="Language / زبان"
    >
      <button
        type="button"
        onClick={() => setLang("en")}
        className={`px-3 py-1.5 text-xs font-black transition ${lang === "en" ? "bg-slate-600 text-white" : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"}`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang("ur")}
        className={`px-3 py-1.5 text-sm font-bold transition ${lang === "ur" ? "bg-slate-600 text-white" : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"}`}
      >
        اردو
      </button>
    </div>
  );
}

// ---------- Stored-value label helpers (DB mein purani Roman values save hain) ----------

export function expenseCategoryLabel(t: TFunction, cat: string): string {
  const map: Record<string, string> = {
    "Kirya (Rent)": "cat.kirya",
    "Bijli / Gas": "cat.bijli",
    "Petrol / Diesel": "cat.petrol",
    "Staff Salary": "cat.salary",
    "Chai / Pani": "cat.chai",
    "Repair / Maintenance": "cat.repair",
    "Mobile / Internet": "cat.mobile",
    "Packing / Bags": "cat.packing",
    "Doosra Kharcha": "cat.other",
  };
  const key = map[cat];
  return key ? t(key) : cat;
}

export function productCategoryLabel(t: TFunction, cat: string): string {
  const map: Record<string, string> = {
    Kirana: "pcat.kirana",
    Drinks: "pcat.drinks",
    Snacks: "pcat.snacks",
    Cosmetics: "pcat.cosmetics",
    Household: "pcat.household",
    Electronics: "pcat.electronics",
    Doosra: "pcat.other",
  };
  const key = map[cat];
  return key ? t(key) : cat;
}

export function unitLabel(t: TFunction, unit: string): string {
  const key = `unit.${unit}`;
  return dict[key] ? t(key) : unit;
}

export function paymentLabel(t: TFunction, type: string): string {
  const key = `pay.${type}`;
  return dict[key] ? t(key) : type;
}
