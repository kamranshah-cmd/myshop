"use client";

import { createContext, useCallback, useContext, useState } from "react";

export type Lang = "en" | "ur";

const LANG_KEY = "myshop-lang-v1";

type Entry = { en: string; ur: string };
type Dict = Record<string, Entry>;

export const dict: Dict = {
  // ---------- Common ----------
  "common.date": { en: "Date", ur: "ØªØ§Ø±ÛŒØ®" },
  "common.name": { en: "Name", ur: "Ù†Ø§Ù…" },
  "common.save": { en: "Save", ur: "Ù…Ø­ÙÙˆØ¸ Ú©Ø±ÛŒÚº" },
  "common.cancel": { en: "Cancel", ur: "Ù…Ù†Ø³ÙˆØ® Ú©Ø±ÛŒÚº" },
  "common.edit": { en: "Edit", ur: "ØªØ±Ù…ÛŒÙ…" },
  "common.delete": { en: "Delete", ur: "Ø­Ø°Ù Ú©Ø±ÛŒÚº" },
  "common.yesDelete": { en: "Yes, Delete", ur: "ÛØ§ÚºØŒ Ø­Ø°Ù Ú©Ø±ÛŒÚº" },
  "common.no": { en: "No", ur: "Ù†ÛÛŒÚº" },
  "common.noKeep": { en: "No, Keep It", ur: "Ù†ÛÛŒÚºØŒ Ø±ÛÙ†Û’ Ø¯ÛŒÚº" },
  "common.action": { en: "Action", ur: "Ú©Ø§Ø±Ø±ÙˆØ§Ø¦ÛŒ" },
  "common.total": { en: "Total", ur: "Ú©Ù„" },
  "common.closeForm": { en: "Close Form", ur: "ÙØ§Ø±Ù… Ø¨Ù†Ø¯ Ú©Ø±ÛŒÚº" },
  "common.phone": { en: "Phone", ur: "ÙÙˆÙ†" },
  "common.phoneNumber": { en: "Phone Number", ur: "ÙÙˆÙ† Ù†Ù…Ø¨Ø±" },
  "common.amount": { en: "Amount", ur: "Ø±Ù‚Ù…" },
  "common.category": { en: "Category", ur: "Ø²Ù…Ø±Û" },
  "common.stock": { en: "stock", ur: "Ø§Ø³Ù¹Ø§Ú©" },

  // ---------- App shell ----------
  "app.tagline": { en: "Complete shop accounts in one place", ur: "Ø¯Ú©Ø§Ù† Ú©Ø§ Ø³Ø§Ø±Ø§ Ø­Ø³Ø§Ø¨ Ø§ÛŒÚ© Ø¬Ú¯Û" },
  "app.dataSaved": { en: "Data is saved in this computer (localStorage)", ur: "ÚˆÛŒÙ¹Ø§ Ø§Ø³ÛŒ Ú©Ù…Ù¾ÛŒÙˆÙ¹Ø± Ù…ÛŒÚº Ù…Ø­ÙÙˆØ¸ ÛÙˆØªØ§ ÛÛ’" },
  "app.reset": { en: "Data Reset (sample / empty)", ur: "ÚˆÛŒÙ¹Ø§ Ø±ÛŒ Ø³ÛŒÙ¹ (Ù†Ù…ÙˆÙ†Û / Ø®Ø§Ù„ÛŒ)" },
  "app.logout": { en: "Logout", ur: "Ù„Ø§Ú¯ Ø¢Ø¤Ù¹" },
  "app.opening": { en: "MyShop is opening...", ur: "Ù…Ø§Ø¦ÛŒ Ø´Ø§Ù¾ Ú©Ú¾Ù„ Ø±ÛØ§ ÛÛ’..." },
  "app.resetTitle": { en: "Reset Data?", ur: "ÚˆÛŒÙ¹Ø§ Ø±ÛŒ Ø³ÛŒÙ¹ Ú©Ø±ÛŒÚºØŸ" },
  "app.resetBody": { en: "All current data (products, sales, udhaar, kharcha) will be deleted. Which option do you want?", ur: "Ù…ÙˆØ¬ÙˆØ¯Û Ø³Ø§Ø±Ø§ ÚˆÛŒÙ¹Ø§ (Ø§Ø´ÛŒØ§Ø¡ØŒ ÙØ±ÙˆØ®ØªØŒ Ø§Ø¯Ú¾Ø§Ø±ØŒ Ø®Ø±Ú†Û) Ø­Ø°Ù ÛÙˆ Ø¬Ø§Ø¦Û’ Ú¯Ø§Û” Ú©ÙˆÙ† Ø³Ø§ Ø¢Ù¾Ø´Ù† Ú†Ø§ÛÛŒÛ’ØŸ" },
  "app.resetSample": { en: "Restore Sample Data (demo)", ur: "Ù†Ù…ÙˆÙ†Û ÚˆÛŒÙ¹Ø§ ÙˆØ§Ù¾Ø³ Ù„Ø§Ø¦ÛŒÚº (ÚˆÛŒÙ…Ùˆ)" },
  "app.resetEmpty": { en: "Clear Everything (fresh start)", ur: "Ø³Ø¨ Ø®Ø§Ù„ÛŒ Ú©Ø± Ø¯ÛŒÚº (Ù†Ø¦ÛŒ Ø´Ø±ÙˆØ¹Ø§Øª)" },
  "app.resetCancel": { en: "Cancel â€” Keep Data", ur: "Ù…Ù†Ø³ÙˆØ® â€” ÚˆÛŒÙ¹Ø§ Ø±ÛÙ†Û’ Ø¯ÛŒÚº" },

  "nav.dashboard": { en: "Dashboard", ur: "ÚˆÛŒØ´ Ø¨ÙˆØ±Úˆ" },
  "nav.sales": { en: "Sale", ur: "ÙØ±ÙˆØ®Øª" },
  "nav.purchase": { en: "Purchase", ur: "Ø®Ø±ÛŒØ¯Ø§Ø±ÛŒ" },
  "nav.products": { en: "Products", ur: "Ø³Ø§Ù…Ø§Ù†" },
  "nav.customers": { en: "Customers", ur: "Ú¯Ø§ÛÚ©" },
  "nav.suppliers": { en: "Suppliers", ur: "Ø³Ù¾Ù„Ø§Ø¦Ø±Ø²" },
  "nav.udhaar": { en: "Udhaar Khata", ur: "Ø§Ø¯Ú¾Ø§Ø± Ú©Ú¾Ø§ØªÛ" },
  "nav.kharcha": { en: "Kharcha", ur: "Ø®Ø±Ú†Û" },

  // ---------- Payment types ----------
  "pay.Cash": { en: "Cash", ur: "Ù†Ù‚Ø¯" },
  "pay.Udhaar": { en: "Udhaar", ur: "Ø§Ø¯Ú¾Ø§Ø±" },
  "pay.Partial": { en: "Partial", ur: "Ø¬Ø²ÙˆÛŒ" },

  // ---------- Login ----------
  "login.subtitle": { en: "Complete shop accounts in one place", ur: "Ø¯Ú©Ø§Ù† Ú©Ø§ Ø³Ø§Ø±Ø§ Ø­Ø³Ø§Ø¨ Ø§ÛŒÚ© Ø¬Ú¯Û" },
  "login.tabLogin": { en: "Login", ur: "Ù„Ø§Ú¯ Ø§ÙÙ†" },
  "login.tabRegister": { en: "New Account", ur: "Ù†ÛŒØ§ Ø§Ú©Ø§Ø¤Ù†Ù¹" },
  "login.nameLabel": { en: "Your Name / Shop Name", ur: "Ø¢Ù¾ Ú©Ø§ Ù†Ø§Ù… / Ø¯Ú©Ø§Ù† Ú©Ø§ Ù†Ø§Ù…" },
  "login.namePh": { en: "e.g. Kamran â€” Kamran General Store", ur: "Ù…Ø«Ø§Ù„: Ú©Ø§Ù…Ø±Ø§Ù† â€” Ú©Ø§Ù…Ø±Ø§Ù† Ø¬Ù†Ø±Ù„ Ø§Ø³Ù¹ÙˆØ±" },
  "login.username": { en: "Username", ur: "ÛŒÙˆØ²Ø± Ù†ÛŒÙ…" },
  "login.usernamePh": { en: "e.g. admin", ur: "Ù…Ø«Ø§Ù„: admin" },
  "login.password": { en: "Password", ur: "Ù¾Ø§Ø³ ÙˆØ±Úˆ" },
  "login.show": { en: "Show", ur: "Ø¯Ú©Ú¾Ø§Ø¦ÛŒÚº" },
  "login.hide": { en: "Hide", ur: "Ú†Ú¾Ù¾Ø§Ø¦ÛŒÚº" },
  "login.btnLogin": { en: "Login", ur: "Ù„Ø§Ú¯ Ø§ÙÙ† Ú©Ø±ÛŒÚº" },
  "login.btnRegister": { en: "Create Account & Login", ur: "Ø§Ú©Ø§Ø¤Ù†Ù¹ Ø¨Ù†Ø§ Ú©Ø± Ù„Ø§Ú¯ Ø§ÙÙ† Ú©Ø±ÛŒÚº" },
  "login.demoTitle": { en: "First time? Demo Account", ur: "Ù¾ÛÙ„ÛŒ Ø¨Ø§Ø±ØŸ Ù†Ù…ÙˆÙ†Û Ø§Ú©Ø§Ø¤Ù†Ù¹" },
  "login.demoFill": { en: "Fill Demo Account", ur: "Ù†Ù…ÙˆÙ†Û Ø§Ú©Ø§Ø¤Ù†Ù¹ Ø¨Ú¾Ø± Ø¯ÛŒÚº" },
  "login.demoHint": { en: "To create your own account click â€œNew Accountâ€ above.", ur: "Ø§Ù¾Ù†Ø§ Ø§Ú©Ø§Ø¤Ù†Ù¹ Ø¨Ù†Ø§Ù†Û’ Ú©Û’ Ù„ÛŒÛ’ Ø§ÙˆÙ¾Ø± Ù†ÛŒØ§ Ø§Ú©Ø§Ø¤Ù†Ù¹ Ù¾Ø± Ú©Ù„Ú© Ú©Ø±ÛŒÚºÛ”" },
  "login.footerNote": { en: "Dashboard opens after login â€” Logout is at the bottom of the sidebar.", ur: "Ù„Ø§Ú¯ Ø§ÙÙ† Ú©Û’ Ø¨Ø¹Ø¯ ÚˆÛŒØ´ Ø¨ÙˆØ±Úˆ Ú©Ú¾Ù„ØªØ§ ÛÛ’ â€” Ù„Ø§Ú¯ Ø¢Ø¤Ù¹ Ø³Ø§Ø¦ÛŒÚˆ Ø¨Ø§Ø± Ú©Û’ Ù†ÛŒÚ†Û’ ÛÛ’Û”" },
  "login.errRequired": { en: "Username and password are both required.", ur: "ÛŒÙˆØ²Ø± Ù†ÛŒÙ… Ø§ÙˆØ± Ù¾Ø§Ø³ ÙˆØ±Úˆ Ø¯ÙˆÙ†ÙˆÚº Ø¶Ø±ÙˆØ±ÛŒ ÛÛŒÚºÛ”" },
  "login.errWrong": { en: "Wrong username or password. Please try again.", ur: "ØºÙ„Ø· ÛŒÙˆØ²Ø± Ù†ÛŒÙ… ÛŒØ§ Ù¾Ø§Ø³ ÙˆØ±ÚˆÛ” Ø¯ÙˆØ¨Ø§Ø±Û Ú©ÙˆØ´Ø´ Ú©Ø±ÛŒÚºÛ”" },
  "login.errAllRequired": { en: "Name, username and password â€” all three are required.", ur: "Ù†Ø§Ù…ØŒ ÛŒÙˆØ²Ø± Ù†ÛŒÙ… Ø§ÙˆØ± Ù¾Ø§Ø³ ÙˆØ±Úˆ â€” ØªÛŒÙ†ÙˆÚº Ø¶Ø±ÙˆØ±ÛŒ ÛÛŒÚºÛ”" },
  "login.errShort": { en: "Keep the password at least 4 characters.", ur: "Ù¾Ø§Ø³ ÙˆØ±Úˆ Ú©Ù… Ø§Ø² Ú©Ù… 4 Ø­Ø±ÙˆÙ Ú©Ø§ Ø±Ú©Ú¾ÛŒÚºÛ”" },
  "login.errTaken": { en: "This username already exists â€” try another one.", ur: "ÛŒÛ ÛŒÙˆØ²Ø± Ù†ÛŒÙ… Ù¾ÛÙ„Û’ Ø³Û’ Ù…ÙˆØ¬ÙˆØ¯ ÛÛ’ â€” Ø¯ÙˆØ³Ø±Ø§ Ù†Ø§Ù… Ø¢Ø²Ù…Ø§Ø¦ÛŒÚºÛ”" },
  "login.demoFilled": { en: "Demo account filled â€” now press the Login button.", ur: "Ù†Ù…ÙˆÙ†Û Ø§Ú©Ø§Ø¤Ù†Ù¹ Ø¨Ú¾Ø± Ø¯ÛŒØ§ ÛÛ’ â€” Ø§Ø¨ Ù„Ø§Ú¯ Ø§ÙÙ† Ø¨Ù¹Ù† Ø¯Ø¨Ø§Ø¦ÛŒÚºÛ”" },

  // ---------- Dashboard ----------
  "dash.hello": { en: "Assalam-o-Alaikum", ur: "Ø§Ù„Ø³Ù„Ø§Ù… Ø¹Ù„ÛŒÚ©Ù…" },
  "dash.subtitle": { en: "Complete shop accounts at a glance", ur: "Ø¯Ú©Ø§Ù† Ú©Ø§ Ø³Ø§Ø±Ø§ Ø­Ø³Ø§Ø¨ Ø§ÛŒÚ© Ù†Ø¸Ø± Ù…ÛŒÚº" },
  "dash.newSale": { en: "+ New Sale", ur: "+ Ù†Ø¦ÛŒ ÙØ±ÙˆØ®Øª" },
  "dash.newKharcha": { en: "+ Kharcha", ur: "+ Ø®Ø±Ú†Û" },
  "dash.todaySales": { en: "Today's Sale", ur: "Ø¢Ø¬ Ú©ÛŒ ÙØ±ÙˆØ®Øª" },
  "dash.salesToday": { en: "sales today", ur: "ÙØ±ÙˆØ®Øª Ø¢Ø¬" },
  "dash.totalSales": { en: "Total Sale", ur: "Ú©Ù„ ÙØ±ÙˆØ®Øª" },
  "dash.invoices": { en: "invoices", ur: "Ø§Ù†ÙˆØ§Ø¦Ø³Ø²" },
  "dash.profit": { en: "Profit", ur: "Ù…Ù†Ø§ÙØ¹" },
  "dash.profitSub": { en: "After deducting expenses", ur: "Ø®Ø±Ú†Û Ù†Ú©Ø§Ù„Ù†Û’ Ú©Û’ Ø¨Ø¹Ø¯" },
  "dash.totalKharcha": { en: "Total Kharcha", ur: "Ú©Ù„ Ø®Ø±Ú†Û" },
  "dash.entries": { en: "entries", ur: "Ø§Ù†Ø¯Ø±Ø§Ø¬Ø§Øª" },
  "dash.receivable": { en: "Udhaar to Receive", ur: "Ù„ÛŒÙ†Ø§ ÛÛ’ (Ø§Ø¯Ú¾Ø§Ø±)" },
  "dash.receivableSub": { en: "from customers", ur: "Ú¯Ø§ÛÚ©ÙˆÚº Ø³Û’" },
  "dash.payable": { en: "Supplier Payable", ur: "Ø¯ÛŒÙ†Ø§ ÛÛ’ (Ø³Ù¾Ù„Ø§Ø¦Ø±)" },
  "dash.payableSub": { en: "to suppliers", ur: "Ø³Ù¾Ù„Ø§Ø¦Ø±Ø² Ú©Ùˆ" },
  "dash.stockValue": { en: "Stock Value", ur: "Ø§Ø³Ù¹Ø§Ú© Ú©ÛŒ Ù‚ÛŒÙ…Øª" },
  "dash.productsWord": { en: "products", ur: "Ø§Ø´ÛŒØ§Ø¡" },
  "dash.totalPurchase": { en: "Total Purchase", ur: "Ú©Ù„ Ø®Ø±ÛŒØ¯Ø§Ø±ÛŒ" },
  "dash.purchasesWord": { en: "purchases", ur: "Ø®Ø±ÛŒØ¯Ø§Ø±ÛŒØ§Úº" },
  "dash.last7": { en: "Last 7 Days Sale", ur: "Ù¾Ú†Ú¾Ù„Û’ 7 Ø¯Ù† Ú©ÛŒ ÙØ±ÙˆØ®Øª" },
  "dash.last7Sub": { en: "Daily total sale (Rs.)", ur: "Ø±ÙˆØ²Ø§Ù†Û Ú©Ù„ ÙØ±ÙˆØ®Øª (Ø±ÙˆÙ¾Û’)" },
  "dash.kharchaCat": { en: "Kharcha â€” By Category", ur: "Ø®Ø±Ú†Û â€” Ø²Ù…Ø±Û’ Ú©Û’ Ù…Ø·Ø§Ø¨Ù‚" },
  "dash.kharchaCatSub": { en: "Where is the most money spent?", ur: "Ø³Ø¨ Ø³Û’ Ø²ÛŒØ§Ø¯Û Ø®Ø±Ú†Û Ú©Ø³ Ù¾Ø± ÛÙˆØªØ§ ÛÛ’ØŸ" },
  "dash.noKharcha": { en: "No expense recorded yet.", ur: "Ø§Ø¨Ú¾ÛŒ Ú©ÙˆØ¦ÛŒ Ø®Ø±Ú†Û Ø¯Ø±Ø¬ Ù†ÛÛŒÚº ÛÙˆØ§Û”" },
  "dash.recentSales": { en: "Latest Sales", ur: "Ø¢Ø®Ø±ÛŒ ÙØ±ÙˆØ®Øª" },
  "dash.viewAll": { en: "View all â†’", ur: "Ø³Ø¨ Ø¯ÛŒÚ©Ú¾ÛŒÚº â†" },
  "dash.noSales": { en: "No sale recorded yet.", ur: "Ø§Ø¨Ú¾ÛŒ Ú©ÙˆØ¦ÛŒ ÙØ±ÙˆØ®Øª Ø¯Ø±Ø¬ Ù†ÛÛŒÚº ÛÛ’Û”" },
  "dash.lowStock": { en: "Low Stock Warning", ur: "Ø§Ø³Ù¹Ø§Ú© Ø®ØªÙ… ÛÙˆÙ†Û’ Ú©ÛŒ ØªÙ†Ø¨ÛŒÛ" },
  "dash.stockOk": { en: "All stock is fine âœ…", ur: "Ø³Ø§Ø±Ø§ Ø§Ø³Ù¹Ø§Ú© Ù¹Ú¾ÛŒÚ© ÛÛ’ âœ…" },
  "dash.onlyLeft": { en: "Only {stock} {unit} left", ur: "ØµØ±Ù {stock} {unit} Ø¨Ø§Ù‚ÛŒ" },
  "dash.topProducts": { en: "Best Selling Products", ur: "Ø³Ø¨ Ø³Û’ Ø²ÛŒØ§Ø¯Û Ø¨Ú©Ù†Û’ ÙˆØ§Ù„ÛŒ Ø§Ø´ÛŒØ§Ø¡" },
  "dash.noTop": { en: "Sales will appear here.", ur: "ÙØ±ÙˆØ®Øª Ú©Û’ Ø¨Ø¹Ø¯ ÛŒÛØ§Úº Ù†Ø¸Ø± Ø¢Ø¦Û’ Ú¯Ø§Û”" },
  "dash.pieces": { en: "pcs", ur: "Ø¹Ø¯Ø¯" },
  "dash.profitCalc": { en: "Gross profit {gross} âˆ’ Expenses {exp} = {profit}", ur: "Ø®Ø§Ù… Ù…Ù†Ø§ÙØ¹ {gross} âˆ’ Ø®Ø±Ú†Û {exp} = {profit}" },

  // ---------- Products ----------
  "prod.title": { en: "Products ðŸ“¦", ur: "Ø³Ø§Ù…Ø§Ù† ðŸ“¦" },
  "prod.subtitle": { en: "All shop items â€” stock, price and profit", ur: "Ø¯Ú©Ø§Ù† Ú©Ø§ Ø³Ø§Ø±Ø§ Ø³Ø§Ù…Ø§Ù† â€” Ø§Ø³Ù¹Ø§Ú©ØŒ Ù‚ÛŒÙ…Øª Ø§ÙˆØ± Ù…Ù†Ø§ÙØ¹" },
  "prod.new": { en: "+ New Product", ur: "+ Ù†ÛŒØ§ Ø³Ø§Ù…Ø§Ù†" },
  "prod.searchPh": { en: "Search product or SKU...", ur: "Ø³Ø§Ù…Ø§Ù† ÛŒØ§ SKU ØªÙ„Ø§Ø´ Ú©Ø±ÛŒÚº..." },
  "prod.thProduct": { en: "Product", ur: "Ø³Ø§Ù…Ø§Ù†" },
  "prod.thPurchase": { en: "Purchase", ur: "Ø®Ø±ÛŒØ¯ Ù‚ÛŒÙ…Øª" },
  "prod.thSale": { en: "Sale Price", ur: "ÙØ±ÙˆØ®Øª Ù‚ÛŒÙ…Øª" },
  "prod.thStock": { en: "Stock", ur: "Ø§Ø³Ù¹Ø§Ú©" },
  "prod.emptyTitle": { en: "No product found", ur: "Ú©ÙˆØ¦ÛŒ Ø³Ø§Ù…Ø§Ù† Ù†ÛÛŒÚº Ù…Ù„Ø§" },
  "prod.emptyHint": { en: "Click '+ New Product' above to add your first item.", ur: "Ù¾ÛÙ„Ø§ Ø³Ø§Ù…Ø§Ù† Ø´Ø§Ù…Ù„ Ú©Ø±Ù†Û’ Ú©Û’ Ù„ÛŒÛ’ Ø§ÙˆÙ¾Ø± '+ Ù†ÛŒØ§ Ø³Ø§Ù…Ø§Ù†' Ù¾Ø± Ú©Ù„Ú© Ú©Ø±ÛŒÚºÛ”" },
  "prod.sku": { en: "SKU / Code", ur: "Ø§ÛŒØ³ Ú©Û’ ÛŒÙˆ / Ú©ÙˆÚˆ" },
  "prod.skuPh": { en: "e.g. KR-001 (leave empty for auto)", ur: "Ù…Ø«Ø§Ù„: KR-001 (Ø®Ø§Ù„ÛŒ Ú†Ú¾ÙˆÚ‘ÛŒÚº ØªÙˆ Ø®ÙˆØ¯ Ø¨Ù† Ø¬Ø§Ø¦Û’ Ú¯Ø§)" },
  "prod.purchasePrice": { en: "Purchase Price (Rs.)", ur: "Ø®Ø±ÛŒØ¯ Ù‚ÛŒÙ…Øª (Ø±ÙˆÙ¾Û’)" },
  "prod.salePrice": { en: "Sale Price (Rs.)", ur: "ÙØ±ÙˆØ®Øª Ù‚ÛŒÙ…Øª (Ø±ÙˆÙ¾Û’)" },
  "prod.stockNow": { en: "Current Stock", ur: "Ù…ÙˆØ¬ÙˆØ¯Û Ø§Ø³Ù¹Ø§Ú©" },
  "prod.unit": { en: "Unit", ur: "Ø§Ú©Ø§Ø¦ÛŒ" },
  "prod.namePh": { en: "e.g. Basmati Rice 5kg", ur: "Ù…Ø«Ø§Ù„: Ø¨Ø§Ø³Ù…ØªÛŒ Ú†Ø§ÙˆÙ„ 5 Ú©Ù„Ùˆ" },
  "prod.formNew": { en: "Add New Product", ur: "Ù†ÛŒØ§ Ø³Ø§Ù…Ø§Ù† Ø´Ø§Ù…Ù„ Ú©Ø±ÛŒÚº" },
  "prod.formEdit": { en: "Edit Product", ur: "Ø³Ø§Ù…Ø§Ù† Ù…ÛŒÚº ØªØ±Ù…ÛŒÙ… Ú©Ø±ÛŒÚº" },
  "prod.deleteTitle": { en: "Delete Product?", ur: "Ø³Ø§Ù…Ø§Ù† Ø­Ø°Ù Ú©Ø±ÛŒÚºØŸ" },
  "prod.deleteBody": { en: "{name} ({sku}) will be deleted permanently. Old sales will not be affected.", ur: "{name} ({sku}) ÛÙ…ÛŒØ´Û Ú©Û’ Ù„ÛŒÛ’ Ø­Ø°Ù ÛÙˆ Ø¬Ø§Ø¦Û’ Ú¯Ø§Û” Ù¾Ø±Ø§Ù†ÛŒ ÙØ±ÙˆØ®Øª Ù¾Ø± Ø§Ø«Ø± Ù†ÛÛŒÚº Ù¾Ú‘Û’ Ú¯Ø§Û”" },
  "prod.marginOn": { en: "Profit on every sale:", ur: "ÙÛŒ ÙØ±ÙˆØ®Øª Ù…Ù†Ø§ÙØ¹:" },

  // ---------- Customers ----------
  "cust.title": { en: "Customers ðŸ‘¥", ur: "Ú¯Ø§ÛÚ© ðŸ‘¥" },
  "cust.subtitle": { en: "Customers â€” name, number and udhaar balance", ur: "Ú¯Ø§ÛÚ© â€” Ù†Ø§Ù…ØŒ Ù†Ù…Ø¨Ø± Ø§ÙˆØ± Ø§Ø¯Ú¾Ø§Ø± Ø¨ÛŒÙ„Ù†Ø³" },
  "cust.new": { en: "+ New Customer", ur: "+ Ù†ÛŒØ§ Ú¯Ø§ÛÚ©" },
  "cust.searchPh": { en: "Search by name or number...", ur: "Ù†Ø§Ù… ÛŒØ§ Ù†Ù…Ø¨Ø± Ø³Û’ ØªÙ„Ø§Ø´ Ú©Ø±ÛŒÚº..." },
  "cust.thAddress": { en: "Address", ur: "Ù¾ØªÛ" },
  "cust.thBalance": { en: "Udhaar Balance", ur: "Ø§Ø¯Ú¾Ø§Ø± Ø¨ÛŒÙ„Ù†Ø³" },
  "cust.lenaAmt": { en: "{amount} to receive", ur: "{amount} Ù„ÛŒÙ†Ø§ ÛÛ’" },
  "cust.zyadaAmt": { en: "{amount} extra deposited", ur: "{amount} Ø²ÛŒØ§Ø¯Û Ø¬Ù…Ø¹" },
  "cust.settled": { en: "Settled âœ“", ur: "ØµØ§Ù Ø­Ø³Ø§Ø¨ âœ“" },
  "cust.khataBtn": { en: "ðŸ“’ Khata", ur: "ðŸ“’ Ú©Ú¾Ø§ØªÛ" },
  "cust.emptyTitle": { en: "No customer found", ur: "Ú©ÙˆØ¦ÛŒ Ú¯Ø§ÛÚ© Ù†ÛÛŒÚº Ù…Ù„Ø§" },
  "cust.emptyHint": { en: "Click '+ New Customer' to add your first customer.", ur: "Ù¾ÛÙ„Ø§ Ú¯Ø§ÛÚ© Ø´Ø§Ù…Ù„ Ú©Ø±Ù†Û’ Ú©Û’ Ù„ÛŒÛ’ '+ Ù†ÛŒØ§ Ú¯Ø§ÛÚ©' Ù¾Ø± Ú©Ù„Ú© Ú©Ø±ÛŒÚºÛ”" },
  "cust.formNew": { en: "Add New Customer", ur: "Ù†ÛŒØ§ Ú¯Ø§ÛÚ© Ø´Ø§Ù…Ù„ Ú©Ø±ÛŒÚº" },
  "cust.formEdit": { en: "Edit Customer", ur: "Ú¯Ø§ÛÚ© Ù…ÛŒÚº ØªØ±Ù…ÛŒÙ… Ú©Ø±ÛŒÚº" },
  "cust.namePh": { en: "e.g. Ahmed Khan", ur: "Ù…Ø«Ø§Ù„: Ø§Ø­Ù…Ø¯ Ø®Ø§Ù†" },
  "cust.addressPh": { en: "Area / Street", ur: "Ù…Ø­Ù„Û / Ú¯Ù„ÛŒ" },
  "cust.deleteTitle": { en: "Delete Customer?", ur: "Ú¯Ø§ÛÚ© Ø­Ø°Ù Ú©Ø±ÛŒÚºØŸ" },
  "cust.deleteBody": { en: "{name} will be deleted. If udhaar is pending, clear the khata first.", ur: "{name} Ø­Ø°Ù ÛÙˆ Ø¬Ø§Ø¦Û’ Ú¯Ø§Û” Ø§Ú¯Ø± Ø§Ø¯Ú¾Ø§Ø± Ø¨Ø§Ù‚ÛŒ ÛÛ’ ØªÙˆ Ù¾ÛÙ„Û’ Ú©Ú¾Ø§ØªÛ ØµØ§Ù Ú©Ø±ÛŒÚºÛ”" },

  // ---------- Suppliers ----------
  "sup.title": { en: "Suppliers ðŸšš", ur: "Ø³Ù¾Ù„Ø§Ø¦Ø±Ø² ðŸšš" },
  "sup.subtitle": { en: "Wholesalers you buy goods from", ur: "ØªÚ¾ÙˆÚ© ÙØ±ÙˆØ´ Ø¬Ù† Ø³Û’ Ø³Ø§Ù…Ø§Ù† Ø®Ø±ÛŒØ¯ØªÛ’ ÛÛŒÚº" },
  "sup.new": { en: "+ New Supplier", ur: "+ Ù†ÛŒØ§ Ø³Ù¾Ù„Ø§Ø¦Ø±" },
  "sup.searchPh": { en: "Search name, company or number...", ur: "Ù†Ø§Ù…ØŒ Ú©Ù…Ù¾Ù†ÛŒ ÛŒØ§ Ù†Ù…Ø¨Ø± ØªÙ„Ø§Ø´ Ú©Ø±ÛŒÚº..." },
  "sup.thCompany": { en: "Company", ur: "Ú©Ù…Ù¾Ù†ÛŒ" },
  "sup.thPayable": { en: "Payable Left", ur: "Ø¨Ø§Ù‚ÛŒ Ø¯ÛŒÙ†Ø§" },
  "sup.denaAmt": { en: "{amount} payable", ur: "{amount} Ø¯ÛŒÙ†Ø§ ÛÛ’" },
  "sup.emptyTitle": { en: "No supplier found", ur: "Ú©ÙˆØ¦ÛŒ Ø³Ù¾Ù„Ø§Ø¦Ø± Ù†ÛÛŒÚº Ù…Ù„Ø§" },
  "sup.emptyHint": { en: "Click '+ New Supplier' to add your first supplier.", ur: "Ù¾ÛÙ„Ø§ Ø³Ù¾Ù„Ø§Ø¦Ø± Ø´Ø§Ù…Ù„ Ú©Ø±Ù†Û’ Ú©Û’ Ù„ÛŒÛ’ '+ Ù†ÛŒØ§ Ø³Ù¾Ù„Ø§Ø¦Ø±' Ù¾Ø± Ú©Ù„Ú© Ú©Ø±ÛŒÚºÛ”" },
  "sup.formNew": { en: "Add New Supplier", ur: "Ù†ÛŒØ§ Ø³Ù¾Ù„Ø§Ø¦Ø± Ø´Ø§Ù…Ù„ Ú©Ø±ÛŒÚº" },
  "sup.formEdit": { en: "Edit Supplier", ur: "Ø³Ù¾Ù„Ø§Ø¦Ø± Ù…ÛŒÚº ØªØ±Ù…ÛŒÙ… Ú©Ø±ÛŒÚº" },
  "sup.namePh": { en: "e.g. Shahid Traders", ur: "Ù…Ø«Ø§Ù„: Ø´Ø§ÛØ¯ Ù¹Ø±ÛŒÚˆØ±Ø²" },
  "sup.company": { en: "Company / Shop", ur: "Ú©Ù…Ù¾Ù†ÛŒ / Ø¯Ú©Ø§Ù†" },
  "sup.companyPh": { en: "Wholesale name", ur: "ØªÚ¾ÙˆÚ© Ú©Ø§ Ù†Ø§Ù…" },
  "sup.deleteTitle": { en: "Delete Supplier?", ur: "Ø³Ù¾Ù„Ø§Ø¦Ø± Ø­Ø°Ù Ú©Ø±ÛŒÚºØŸ" },
  "sup.deleteBody": { en: "{name} will be deleted.", ur: "{name} Ø­Ø°Ù ÛÙˆ Ø¬Ø§Ø¦Û’ Ú¯Ø§Û”" },

  // ---------- Sale ----------
  "sale.title": { en: "Sale ðŸ§¾", ur: "ÙØ±ÙˆØ®Øª ðŸ§¾" },
  "sale.subtitle": { en: "Create a new sale â€” cash or on udhaar", ur: "Ù†Ø¦ÛŒ ÙØ±ÙˆØ®Øª Ø¨Ù†Ø§Ø¦ÛŒÚº â€” Ù†Ù‚Ø¯ ÛŒØ§ Ø§Ø¯Ú¾Ø§Ø± Ù¾Ø±" },
  "sale.newBtn": { en: "+ New Sale", ur: "+ Ù†Ø¦ÛŒ ÙØ±ÙˆØ®Øª" },
  "sale.saved": { en: "Sale {invoice} saved â€” {total}", ur: "ÙØ±ÙˆØ®Øª {invoice} Ù…Ø­ÙÙˆØ¸ ÛÙˆ Ú¯Ø¦ÛŒ â€” {total}" },
  "sale.customer": { en: "Customer", ur: "Ú¯Ø§ÛÚ©" },
  "sale.cashSaleOpt": { en: "Cash Sale (walk-in customer)", ur: "Ù†Ù‚Ø¯ ÙØ±ÙˆØ®Øª (Ø¹Ø§Ù… Ú¯Ø§ÛÚ©)" },
  "sale.payment": { en: "Payment", ur: "Ø§Ø¯Ø§Ø¦ÛŒÚ¯ÛŒ" },
  "sale.udhaarNeedCustomer": { en: "Select a customer for udhaar", ur: "Ø§Ø¯Ú¾Ø§Ø± Ú©Û’ Ù„ÛŒÛ’ Ú¯Ø§ÛÚ© Ù…Ù†ØªØ®Ø¨ Ú©Ø±ÛŒÚº" },
  "sale.pickProducts": { en: "Add items (click)", ur: "Ø³Ø§Ù…Ø§Ù† Ø´Ø§Ù…Ù„ Ú©Ø±ÛŒÚº (Ú©Ù„Ú© Ú©Ø±ÛŒÚº)" },
  "sale.noProductsYet": { en: "First add items in Products.", ur: "Ù¾ÛÙ„Û’ Ø³Ø§Ù…Ø§Ù† Ù…ÛŒÚº Ø§Ø´ÛŒØ§Ø¡ Ø´Ø§Ù…Ù„ Ú©Ø±ÛŒÚºÛ”" },
  "sale.thItem": { en: "Item", ur: "Ø³Ø§Ù…Ø§Ù†" },
  "sale.thQty": { en: "Qty", ur: "Ù…Ù‚Ø¯Ø§Ø±" },
  "sale.thRate": { en: "Rate (Rs.)", ur: "Ù†Ø±Ø® (Ø±ÙˆÙ¾Û’)" },
  "sale.thAmount": { en: "Amount", ur: "Ø±Ù‚Ù…" },
  "sale.clickHint": { en: "Click a product above to add it to the sale.", ur: "ÙØ±ÙˆØ®Øª Ù…ÛŒÚº Ø´Ø§Ù…Ù„ Ú©Ø±Ù†Û’ Ú©Û’ Ù„ÛŒÛ’ Ø§ÙˆÙ¾Ø± Ø³Û’ Ø³Ø§Ù…Ø§Ù† Ù¾Ø± Ú©Ù„Ú© Ú©Ø±ÛŒÚºÛ”" },
  "sale.stockIs": { en: "stock is {stock}", ur: "Ø§Ø³Ù¹Ø§Ú© {stock} ÛÛ’" },
  "sale.discount": { en: "Discount (Rs.)", ur: "Ø±Ø¹Ø§ÛŒØª (Ø±ÙˆÙ¾Û’)" },
  "sale.paidNow": { en: "Paid Now (Rs.)", ur: "Ø§Ø¨Ú¾ÛŒ Ø¯ÛŒØ§ (Ø±ÙˆÙ¾Û’)" },
  "sale.subtotal": { en: "Subtotal", ur: "Ø°ÛŒÙ„ÛŒ Ú©Ù„" },
  "sale.discountMinus": { en: "âˆ’ Discount {amount}", ur: "âˆ’ Ø±Ø¹Ø§ÛŒØª {amount}" },
  "sale.cashWillGet": { en: "Cash to receive: {total}", ur: "Ù†Ù‚Ø¯ Ù…Ù„Û’ Ú¯Ø§: {total}" },
  "sale.fullUdhaar": { en: "Full amount to udhaar khata: {total}", ur: "Ù¾ÙˆØ±Ø§ Ø§Ø¯Ú¾Ø§Ø± Ú©Ú¾Ø§ØªÛ’ Ù…ÛŒÚº Ø¬Ø§Ø¦Û’ Ú¯Ø§: {total}" },
  "sale.partialNote": { en: "Paid now: {paid} â€¢ Udhaar remaining: {left}", ur: "Ø§Ø¨Ú¾ÛŒ Ù…Ù„Ø§: {paid} â€¢ Ø¨Ø§Ù‚ÛŒ Ø§Ø¯Ú¾Ø§Ø±: {left}" },
  "sale.overStockWarn": { en: "Some items have low stock â€” fix the quantity or bring stock via Purchase first.", ur: "Ú©Ú†Ú¾ Ø³Ø§Ù…Ø§Ù† Ú©Ø§ Ø§Ø³Ù¹Ø§Ú© Ú©Ù… ÛÛ’ â€” Ù…Ù‚Ø¯Ø§Ø± Ù¹Ú¾ÛŒÚ© Ú©Ø±ÛŒÚº ÛŒØ§ Ù¾ÛÙ„Û’ Ø®Ø±ÛŒØ¯Ø§Ø±ÛŒ Ø³Û’ Ø§Ø³Ù¹Ø§Ú© Ù„Ø§Ø¦ÛŒÚºÛ”" },
  "sale.saveBtn": { en: "Save Sale âœ“", ur: "ÙØ±ÙˆØ®Øª Ù…Ø­ÙÙˆØ¸ Ú©Ø±ÛŒÚº âœ“" },
  "sale.searchPh": { en: "Search invoice or customer...", ur: "Ø§Ù†ÙˆØ§Ø¦Ø³ ÛŒØ§ Ú¯Ø§ÛÚ© ØªÙ„Ø§Ø´ Ú©Ø±ÛŒÚº..." },
  "sale.emptyTitle": { en: "No sale record found", ur: "Ú©ÙˆØ¦ÛŒ ÙØ±ÙˆØ®Øª Ø¯Ø±Ø¬ Ù†ÛÛŒÚº Ù…Ù„ÛŒ" },
  "sale.emptyHint": { en: "Click '+ New Sale' to create your first sale.", ur: "Ù¾ÛÙ„ÛŒ ÙØ±ÙˆØ®Øª Ø¨Ù†Ø§Ù†Û’ Ú©Û’ Ù„ÛŒÛ’ '+ Ù†Ø¦ÛŒ ÙØ±ÙˆØ®Øª' Ù¾Ø± Ú©Ù„Ú© Ú©Ø±ÛŒÚºÛ”" },
  "sale.thInvoice": { en: "Invoice", ur: "Ø§Ù†ÙˆØ§Ø¦Ø³" },
  "sale.thPaidRecv": { en: "Received (Paid)", ur: "ÙˆØµÙˆÙ„ Ø´Ø¯Û" },
  "sale.thRemaining": { en: "Udhaar Remaining", ur: "Ø¨Ø§Ù‚ÛŒ Ø§Ø¯Ú¾Ø§Ø±" },
  "sale.deleteTitle": { en: "Delete Sale?", ur: "ÙØ±ÙˆØ®Øª Ø­Ø°Ù Ú©Ø±ÛŒÚºØŸ" },
  "sale.deleteBody": { en: "Sale {invoice} ({total}) will be deleted, stock will be restored and the udhaar khata will be corrected.", ur: "ÙØ±ÙˆØ®Øª {invoice} ({total}) Ø­Ø°Ù ÛÙˆ Ø¬Ø§Ø¦Û’ Ú¯ÛŒØŒ Ø§Ø³Ù¹Ø§Ú© ÙˆØ§Ù¾Ø³ Ø¢ Ø¬Ø§Ø¦Û’ Ú¯Ø§ Ø§ÙˆØ± Ø§Ø¯Ú¾Ø§Ø± Ú©Ú¾Ø§ØªÛ Ø¨Ú¾ÛŒ Ù¹Ú¾ÛŒÚ© ÛÙˆ Ø¬Ø§Ø¦Û’ Ú¯Ø§Û”" },

  // ---------- Purchase ----------
  "pur.title": { en: "Purchase ðŸšš", ur: "Ø®Ø±ÛŒØ¯Ø§Ø±ÛŒ ðŸšš" },
  "pur.subtitle": { en: "Buy goods from supplier â€” stock auto increases", ur: "Ø³Ù¾Ù„Ø§Ø¦Ø± Ø³Û’ Ø³Ø§Ù…Ø§Ù† Ø®Ø±ÛŒØ¯ÛŒÚº â€” Ø§Ø³Ù¹Ø§Ú© Ø®ÙˆØ¯ Ø¨Ú‘Ú¾ Ø¬Ø§Ø¦Û’ Ú¯Ø§" },
  "pur.newBtn": { en: "+ New Purchase", ur: "+ Ù†Ø¦ÛŒ Ø®Ø±ÛŒØ¯Ø§Ø±ÛŒ" },
  "pur.saved": { en: "Purchase {invoice} saved â€” stock updated ({total})", ur: "Ø®Ø±ÛŒØ¯Ø§Ø±ÛŒ {invoice} Ù…Ø­ÙÙˆØ¸ ÛÙˆ Ú¯Ø¦ÛŒ â€” Ø§Ø³Ù¹Ø§Ú© Ø§Ù¾ÚˆÛŒÙ¹ ({total})" },
  "pur.supplier": { en: "Supplier", ur: "Ø³Ù¾Ù„Ø§Ø¦Ø±" },
  "pur.cashOpt": { en: "Cash Purchase (no supplier)", ur: "Ù†Ù‚Ø¯ Ø®Ø±ÛŒØ¯Ø§Ø±ÛŒ (Ø¨ØºÛŒØ± Ø³Ù¾Ù„Ø§Ø¦Ø±)" },
  "pur.udhaarNeedSupplier": { en: "Select a supplier for udhaar purchase", ur: "Ø§Ø¯Ú¾Ø§Ø± Ø®Ø±ÛŒØ¯Ø§Ø±ÛŒ Ú©Û’ Ù„ÛŒÛ’ Ø³Ù¾Ù„Ø§Ø¦Ø± Ù…Ù†ØªØ®Ø¨ Ú©Ø±ÛŒÚº" },
  "pur.thPurchaseRate": { en: "Purchase Rate", ur: "Ø®Ø±ÛŒØ¯ Ù†Ø±Ø®" },
  "pur.rateNote": { en: "Note: saving the purchase rate sets the product's new cost price.", ur: "Ù†ÙˆÙ¹: Ø®Ø±ÛŒØ¯ Ù†Ø±Ø® Ù…Ø­ÙÙˆØ¸ Ú©Ø±Ù†Û’ Ø³Û’ Ø³Ø§Ù…Ø§Ù† Ú©ÛŒ Ù†Ø¦ÛŒ Ø®Ø±ÛŒØ¯ Ù‚ÛŒÙ…Øª Ø¨Ù† Ø¬Ø§Ø¦Û’ Ú¯ÛŒÛ”" },
  "pur.clickHint": { en: "Click a product above to add it to the purchase.", ur: "Ø®Ø±ÛŒØ¯Ø§Ø±ÛŒ Ù…ÛŒÚº Ø´Ø§Ù…Ù„ Ú©Ø±Ù†Û’ Ú©Û’ Ù„ÛŒÛ’ Ø§ÙˆÙ¾Ø± Ø³Û’ Ø³Ø§Ù…Ø§Ù† Ù¾Ø± Ú©Ù„Ú© Ú©Ø±ÛŒÚºÛ”" },
  "pur.cashPaid": { en: "Cash paid: {total}", ur: "Ù†Ù‚Ø¯ Ø¯ÛŒØ§: {total}" },
  "pur.fullUdhaar": { en: "Full amount payable to supplier: {total}", ur: "Ù¾ÙˆØ±Ø§ Ø³Ù¾Ù„Ø§Ø¦Ø± Ú©Ùˆ Ø¯ÛŒÙ†Ø§: {total}" },
  "pur.partialNote": { en: "Paid now: {paid} â€¢ Remaining payable: {left}", ur: "Ø§Ø¨Ú¾ÛŒ Ø¯ÛŒØ§: {paid} â€¢ Ø¨Ø§Ù‚ÛŒ Ø¯ÛŒÙ†Ø§: {left}" },
  "pur.saveBtn": { en: "Save Purchase âœ“", ur: "Ø®Ø±ÛŒØ¯Ø§Ø±ÛŒ Ù…Ø­ÙÙˆØ¸ Ú©Ø±ÛŒÚº âœ“" },
  "pur.searchPh": { en: "Search invoice or supplier...", ur: "Ø§Ù†ÙˆØ§Ø¦Ø³ ÛŒØ§ Ø³Ù¾Ù„Ø§Ø¦Ø± ØªÙ„Ø§Ø´ Ú©Ø±ÛŒÚº..." },
  "pur.emptyTitle": { en: "No purchase record found", ur: "Ú©ÙˆØ¦ÛŒ Ø®Ø±ÛŒØ¯Ø§Ø±ÛŒ Ø¯Ø±Ø¬ Ù†ÛÛŒÚº Ù…Ù„ÛŒ" },
  "pur.emptyHint": { en: "Click '+ New Purchase' to save your first purchase.", ur: "Ù¾ÛÙ„ÛŒ Ø®Ø±ÛŒØ¯Ø§Ø±ÛŒ Ù…Ø­ÙÙˆØ¸ Ú©Ø±Ù†Û’ Ú©Û’ Ù„ÛŒÛ’ '+ Ù†Ø¦ÛŒ Ø®Ø±ÛŒØ¯Ø§Ø±ÛŒ' Ù¾Ø± Ú©Ù„Ú© Ú©Ø±ÛŒÚºÛ”" },
  "pur.thPaidGiven": { en: "Paid", ur: "Ø¯ÛŒØ§ Ú¯ÛŒØ§" },
  "pur.thRemainingPayable": { en: "Payable Remaining", ur: "Ø¨Ø§Ù‚ÛŒ Ø¯ÛŒÙ†Ø§" },
  "pur.payBtn": { en: "Pay", ur: "Ø§Ø¯Ø§Ø¦ÛŒÚ¯ÛŒ Ú©Ø±ÛŒÚº" },
  "pur.payTitle": { en: "Pay Supplier", ur: "Ø³Ù¾Ù„Ø§Ø¦Ø± Ú©Ùˆ Ø§Ø¯Ø§Ø¦ÛŒÚ¯ÛŒ Ú©Ø±ÛŒÚº" },
  "pur.payLeft": { en: "{name} â€” payable remaining on this invoice: {left}", ur: "{name} â€” Ø§Ø³ Ø§Ù†ÙˆØ§Ø¦Ø³ Ù¾Ø± Ø¨Ø§Ù‚ÛŒ Ø¯ÛŒÙ†Ø§: {left}" },
  "pur.payAmountLabel": { en: "How much paid? (Rs.)", ur: "Ú©ØªÙ†Û’ Ù¾ÛŒØ³Û’ Ø¯ÛŒÛ’ØŸ (Ø±ÙˆÙ¾Û’)" },
  "pur.payConfirm": { en: "Record Payment", ur: "Ø§Ø¯Ø§Ø¦ÛŒÚ¯ÛŒ Ø¯Ø±Ø¬ Ú©Ø±ÛŒÚº" },
  "pur.deleteTitle": { en: "Delete Purchase?", ur: "Ø®Ø±ÛŒØ¯Ø§Ø±ÛŒ Ø­Ø°Ù Ú©Ø±ÛŒÚºØŸ" },
  "pur.deleteBody": { en: "Purchase {invoice} ({total}) will be deleted and stock will decrease back.", ur: "Ø®Ø±ÛŒØ¯Ø§Ø±ÛŒ {invoice} ({total}) Ø­Ø°Ù ÛÙˆ Ø¬Ø§Ø¦Û’ Ú¯ÛŒ Ø§ÙˆØ± Ø§Ø³Ù¹Ø§Ú© ÙˆØ§Ù¾Ø³ Ú©Ù… ÛÙˆ Ø¬Ø§Ø¦Û’ Ú¯Ø§Û”" },
  "pur.costWord": { en: "cost", ur: "Ù„Ø§Ú¯Øª" },

  // ---------- Udhaar Khata ----------
  "ud.title": { en: "Udhaar Khata ðŸ“’", ur: "Ø§Ø¯Ú¾Ø§Ø± Ú©Ú¾Ø§ØªÛ ðŸ“’" },
  "ud.subtitle": { en: "Who owes you and whom you owe â€” complete accounts", ur: "Ú©Ø³ Ø³Û’ Ú©ØªÙ†Ø§ Ù„ÛŒÙ†Ø§ ÛÛ’ Ø§ÙˆØ± Ú©Ø³ Ú©Ùˆ Ú©ØªÙ†Ø§ Ø¯ÛŒÙ†Ø§ ÛÛ’ â€” Ù…Ú©Ù…Ù„ Ú©Ú¾Ø§ØªÛ" },
  "ud.receivableCard": { en: "Udhaar to Receive (Customers)", ur: "Ù„ÛŒÙ†Ø§ ÛÛ’ (Ú¯Ø§ÛÚ©ÙˆÚº Ø³Û’ Ø§Ø¯Ú¾Ø§Ø±)" },
  "ud.payableCard": { en: "Payable (Suppliers)", ur: "Ø¯ÛŒÙ†Ø§ ÛÛ’ (Ø³Ù¾Ù„Ø§Ø¦Ø±Ø² Ú©Ùˆ)" },
  "ud.fromCustomers": { en: "{n} customers", ur: "{n} Ú¯Ø§ÛÚ©ÙˆÚº Ø³Û’" },
  "ud.toSuppliers": { en: "{n} suppliers", ur: "{n} Ø³Ù¾Ù„Ø§Ø¦Ø±Ø² Ú©Ùˆ" },
  "ud.tabCustomer": { en: "ðŸ‘¥ Customer Udhaar", ur: "ðŸ‘¥ Ú¯Ø§ÛÚ© Ú©Ø§ Ø§Ø¯Ú¾Ø§Ø±" },
  "ud.tabSupplier": { en: "ðŸšš Supplier Payable", ur: "ðŸšš Ø³Ù¾Ù„Ø§Ø¦Ø± Ú©Ø§ Ø¯ÛŒÙ†Ø§" },
  "ud.searchCustomer": { en: "Search customer...", ur: "Ú¯Ø§ÛÚ© ØªÙ„Ø§Ø´ Ú©Ø±ÛŒÚº..." },
  "ud.searchSupplier": { en: "Search supplier...", ur: "Ø³Ù¾Ù„Ø§Ø¦Ø± ØªÙ„Ø§Ø´ Ú©Ø±ÛŒÚº..." },
  "ud.noCustomers": { en: "No customer", ur: "Ú©ÙˆØ¦ÛŒ Ú¯Ø§ÛÚ© Ù†ÛÛŒÚº" },
  "ud.noCustomersHint": { en: "Add customers from the Customers page.", ur: "Ú¯Ø§ÛÚ©ÙˆÚº Ú©Û’ ØµÙØ­Û’ Ø³Û’ Ú¯Ø§ÛÚ© Ø´Ø§Ù…Ù„ Ú©Ø±ÛŒÚºÛ”" },
  "ud.noSuppliers": { en: "No supplier", ur: "Ú©ÙˆØ¦ÛŒ Ø³Ù¾Ù„Ø§Ø¦Ø± Ù†ÛÛŒÚº" },
  "ud.noSuppliersHint": { en: "Add suppliers from the Suppliers page.", ur: "Ø³Ù¾Ù„Ø§Ø¦Ø±Ø² Ú©Û’ ØµÙØ­Û’ Ø³Û’ Ø³Ù¾Ù„Ø§Ø¦Ø± Ø´Ø§Ù…Ù„ Ú©Ø±ÛŒÚºÛ”" },
  "ud.pickCustomerTitle": { en: "Select a customer", ur: "Ú¯Ø§ÛÚ© Ù…Ù†ØªØ®Ø¨ Ú©Ø±ÛŒÚº" },
  "ud.pickCustomerSub": { en: "His/her complete udhaar khata will open here.", ur: "Ø§Ø³ Ú©Ø§ Ù…Ú©Ù…Ù„ Ø§Ø¯Ú¾Ø§Ø± Ú©Ú¾Ø§ØªÛ ÛŒÛØ§Úº Ú©Ú¾Ù„ Ø¬Ø§Ø¦Û’ Ú¯Ø§Û”" },
  "ud.pickSupplierTitle": { en: "Select a supplier", ur: "Ø³Ù¾Ù„Ø§Ø¦Ø± Ù…Ù†ØªØ®Ø¨ Ú©Ø±ÛŒÚº" },
  "ud.pickSupplierSub": { en: "All his purchases and payable will show here.", ur: "Ø§Ø³ Ú©ÛŒ ØªÙ…Ø§Ù… Ø®Ø±ÛŒØ¯Ø§Ø±ÛŒØ§Úº Ø§ÙˆØ± Ø¯ÛŒÙ†Ø§ ÛŒÛØ§Úº Ù†Ø¸Ø± Ø¢Ø¦Û’ Ú¯Ø§Û”" },
  "ud.baqiUdhaar": { en: "Udhaar remaining:", ur: "Ø¨Ø§Ù‚ÛŒ Ø§Ø¯Ú¾Ø§Ø±:" },
  "ud.jamaBtn": { en: "ðŸ’° Record Payment", ur: "ðŸ’° Ø¬Ù…Ø¹ Ú©Ø±ÛŒÚº" },
  "ud.udhaarDoBtn": { en: "ðŸ“ Give Udhaar", ur: "ðŸ“ Ø§Ø¯Ú¾Ø§Ø± Ø¯ÛŒÚº" },
  "ud.thDetail": { en: "Details", ur: "ØªÙØµÛŒÙ„" },
  "ud.thUdhaarPlus": { en: "Udhaar (+)", ur: "Ø§Ø¯Ú¾Ø§Ø± (+)" },
  "ud.thJamaMinus": { en: "Payment (âˆ’)", ur: "Ø¬Ù…Ø¹ (âˆ’)" },
  "ud.thBalance": { en: "Balance Remaining", ur: "Ø¨Ø§Ù‚ÛŒ Ø¨ÛŒÙ„Ù†Ø³" },
  "ud.noEntries": { en: "No udhaar record for this customer yet.", ur: "Ø§Ø³ Ú¯Ø§ÛÚ© Ú©Ø§ Ú©ÙˆØ¦ÛŒ Ø§Ø¯Ú¾Ø§Ø± Ø±ÛŒÚ©Ø§Ø±Úˆ Ø§Ø¨Ú¾ÛŒ Ù†ÛÛŒÚº ÛÛ’Û”" },
  "ud.totalPayableLeft": { en: "Total payable remaining:", ur: "Ú©Ù„ Ø¨Ø§Ù‚ÛŒ Ø¯ÛŒÙ†Ø§:" },
  "ud.denaDoBtn": { en: "ðŸ’¸ Pay Now", ur: "ðŸ’¸ Ø¯ÛŒÙ†Ø§ Ø¯ÛŒÚº" },
  "ud.thInvoiceTotal": { en: "Invoice Total", ur: "Ø§Ù†ÙˆØ§Ø¦Ø³ Ú©Ù„" },
  "ud.thPaid": { en: "Paid", ur: "Ø¯ÛŒØ§" },
  "ud.thRemaining": { en: "Remaining", ur: "Ø¨Ø§Ù‚ÛŒ" },
  "ud.purchaseWord": { en: "Purchase", ur: "Ø®Ø±ÛŒØ¯Ø§Ø±ÛŒ" },
  "ud.clearBadge": { en: "Clear âœ“", ur: "ØµØ§Ù âœ“" },
  "ud.paymentRow": { en: "Payment given: {amount}", ur: "Ø§Ø¯Ø§Ø¦ÛŒÚ¯ÛŒ Ú©ÛŒ Ú¯Ø¦ÛŒ: {amount}" },
  "ud.supplierNote": { en: "Note: payments above are deducted from the total payable â€” adjusted against any purchase.", ur: "Ù†ÙˆÙ¹: Ø§ÙˆÙ¾Ø± Ú©ÛŒ Ø§Ø¯Ø§Ø¦ÛŒÚ¯ÛŒ Ú©Ù„ Ø¯ÛŒÙ†Û’ Ø³Û’ Ù…Ù†ÛØ§ ÛÙˆØªÛŒ ÛÛ’ â€” Ú©Ø³ÛŒ Ø¨Ú¾ÛŒ Ø®Ø±ÛŒØ¯Ø§Ø±ÛŒ Ú©Û’ Ø®Ù„Ø§Ù Ø§ÛŒÚˆØ¬Ø³Ù¹ ÛÙˆ Ø¬Ø§ØªÛŒ ÛÛ’Û”" },
  "ud.noRecord": { en: "No record found.", ur: "Ú©ÙˆØ¦ÛŒ Ø±ÛŒÚ©Ø§Ø±Úˆ Ù†ÛÛŒÚº Ù…Ù„Ø§Û”" },
  "ud.entryPayCustomer": { en: "Record Payment â€” Receiving", ur: "Ø¬Ù…Ø¹ Ú©Ø±ÛŒÚº â€” Ø§Ø¯Ø§Ø¦ÛŒÚ¯ÛŒ Ù„ÛŒÙ†Ø§" },
  "ud.entryPaySupplier": { en: "Pay â€” Payment to Supplier", ur: "Ø¯ÛŒÙ†Ø§ Ø¯ÛŒÚº â€” Ø³Ù¾Ù„Ø§Ø¦Ø± Ú©Ùˆ Ø§Ø¯Ø§Ø¦ÛŒÚ¯ÛŒ" },
  "ud.entryUdhaarTitle": { en: "Give Udhaar â€” Write in Khata", ur: "Ø§Ø¯Ú¾Ø§Ø± Ø¯ÛŒÚº â€” Ú©Ú¾Ø§ØªÛ’ Ù…ÛŒÚº Ù„Ú©Ú¾ÛŒÚº" },
  "ud.entrySubPay": { en: "{name} â€” money will be deposited", ur: "{name} â€” Ø±Ù‚Ù… Ø¬Ù…Ø¹ ÛÙˆ Ú¯ÛŒ" },
  "ud.entrySubUdhaar": { en: "{name} â€” udhaar will increase", ur: "{name} â€” Ø§Ø¯Ú¾Ø§Ø± Ø¨Ú‘Ú¾Û’ Ú¯Ø§" },
  "ud.amountLabel": { en: "Amount (Rs.) *", ur: "Ø±Ù‚Ù… (Ø±ÙˆÙ¾Û’) *" },
  "ud.noteLabel": { en: "Note / Details", ur: "Ù†ÙˆÙ¹ / ØªÙØµÛŒÙ„" },
  "ud.notePhPay": { en: "e.g. Cash payment received", ur: "Ù…Ø«Ø§Ù„: Ù†Ù‚Ø¯ Ø§Ø¯Ø§Ø¦ÛŒÚ¯ÛŒ Ù…Ù„ÛŒ" },
  "ud.notePhUdhaar": { en: "e.g. Old udhaar", ur: "Ù…Ø«Ø§Ù„: Ù¾Ø±Ø§Ù†Ø§ Ø§Ø¯Ú¾Ø§Ø±" },
  "ud.defaultPayNote": { en: "Payment received", ur: "Ø§Ø¯Ø§Ø¦ÛŒÚ¯ÛŒ ÙˆØµÙˆÙ„ ÛÙˆØ¦ÛŒ" },
  "ud.defaultUdhaarNote": { en: "Udhaar given", ur: "Ø§Ø¯Ú¾Ø§Ø± Ø¯ÛŒØ§ Ú¯ÛŒØ§" },
  "ud.savedPay": { en: "{amount} deposited from {name}", ur: "{name} Ø³Û’ {amount} Ø¬Ù…Ø¹ ÛÙˆ Ú¯ÛŒØ§" },
  "ud.savedUdhaar": { en: "{amount} udhaar given to {name}", ur: "{name} Ú©Ùˆ {amount} Ø§Ø¯Ú¾Ø§Ø± Ø¯ÛŒØ§ Ú¯ÛŒØ§" },

  // ---------- Kharcha ----------
  "kh.title": { en: "Kharcha ðŸ’¸", ur: "Ø®Ø±Ú†Û ðŸ’¸" },
  "kh.subtitle": { en: "Daily shop expenses â€” rent, electricity, petrol, chai pani etc.", ur: "Ø¯Ú©Ø§Ù† Ú©Ø§ Ø±ÙˆØ²Ø§Ù†Û Ø®Ø±Ú†Û â€” Ú©Ø±Ø§ÛŒÛØŒ Ø¨Ø¬Ù„ÛŒØŒ Ù¾ÛŒÙ¹Ø±ÙˆÙ„ØŒ Ú†Ø§Ø¦Û’ Ù¾Ø§Ù†ÛŒ ÙˆØºÛŒØ±Û" },
  "kh.new": { en: "+ New Kharcha", ur: "+ Ù†ÛŒØ§ Ø®Ø±Ú†Û" },
  "kh.today": { en: "Today's Kharcha", ur: "Ø¢Ø¬ Ú©Ø§ Ø®Ø±Ú†Û" },
  "kh.month": { en: "This Month", ur: "Ø§Ø³ Ù…ÛÛŒÙ†Û’ Ú©Ø§" },
  "kh.kul": { en: "Total Kharcha", ur: "Ú©Ù„ Ø®Ø±Ú†Û" },
  "kh.filterRemove": { en: "âœ• Remove filter", ur: "âœ• ÙÙ„Ù¹Ø± ÛÙ¹Ø§Ø¦ÛŒÚº" },
  "kh.searchPh": { en: "Search kharcha (note/category)...", ur: "Ø®Ø±Ú†Û ØªÙ„Ø§Ø´ Ú©Ø±ÛŒÚº (Ù†ÙˆÙ¹/Ø²Ù…Ø±Û)..." },
  "kh.emptyTitle": { en: "No kharcha found", ur: "Ú©ÙˆØ¦ÛŒ Ø®Ø±Ú†Û Ù†ÛÛŒÚº Ù…Ù„Ø§" },
  "kh.emptyHint": { en: "Click '+ New Kharcha' to write today's expense.", ur: "Ø¢Ø¬ Ú©Ø§ Ø®Ø±Ú†Û Ù„Ú©Ú¾Ù†Û’ Ú©Û’ Ù„ÛŒÛ’ '+ Ù†ÛŒØ§ Ø®Ø±Ú†Û' Ù¾Ø± Ú©Ù„Ú© Ú©Ø±ÛŒÚºÛ”" },
  "kh.thNote": { en: "Details (Note)", ur: "ØªÙØµÛŒÙ„ (Ù†ÙˆÙ¹)" },
  "kh.formNew": { en: "Write New Kharcha", ur: "Ù†ÛŒØ§ Ø®Ø±Ú†Û Ù„Ú©Ú¾ÛŒÚº" },
  "kh.formEdit": { en: "Edit Kharcha", ur: "Ø®Ø±Ú†Û’ Ù…ÛŒÚº ØªØ±Ù…ÛŒÙ… Ú©Ø±ÛŒÚº" },
  "kh.amountLabel": { en: "Amount (Rs.) *", ur: "Ø±Ù‚Ù… (Ø±ÙˆÙ¾Û’) *" },
  "kh.notePh": { en: "e.g. Electricity bill paid", ur: "Ù…Ø«Ø§Ù„: Ø¨Ø¬Ù„ÛŒ Ú©Ø§ Ø¨Ù„ Ø¨Ú¾Ø±Ø§" },
  "kh.deleteTitle": { en: "Delete Kharcha?", ur: "Ø®Ø±Ú†Û Ø­Ø°Ù Ú©Ø±ÛŒÚºØŸ" },
  "kh.deleteBody": { en: "{cat} â€” {amount} ({date}) will be deleted.", ur: "{cat} â€” {amount} ({date}) Ø­Ø°Ù ÛÙˆ Ø¬Ø§Ø¦Û’ Ú¯Ø§Û”" },

  // ---------- Stored category / unit labels (display only) ----------
  "cat.kirya": { en: "Kirya (Rent)", ur: "Ú©Ø±Ø§ÛŒÛ" },
  "cat.bijli": { en: "Bijli / Gas", ur: "Ø¨Ø¬Ù„ÛŒ / Ú¯ÛŒØ³" },
  "cat.petrol": { en: "Petrol / Diesel", ur: "Ù¾ÛŒÙ¹Ø±ÙˆÙ„ / ÚˆÛŒØ²Ù„" },
  "cat.salary": { en: "Staff Salary", ur: "Ù…Ù„Ø§Ø²Ù…ÛŒÙ† Ú©ÛŒ ØªÙ†Ø®ÙˆØ§Û" },
  "cat.chai": { en: "Chai / Pani", ur: "Ú†Ø§Ø¦Û’ / Ù¾Ø§Ù†ÛŒ" },
  "cat.repair": { en: "Repair / Maintenance", ur: "Ù…Ø±Ù…Øª / Ø¯ÛŒÚ©Ú¾ Ø¨Ú¾Ø§Ù„" },
  "cat.mobile": { en: "Mobile / Internet", ur: "Ù…ÙˆØ¨Ø§Ø¦Ù„ / Ø§Ù†Ù¹Ø±Ù†ÛŒÙ¹" },
  "cat.packing": { en: "Packing / Bags", ur: "Ù¾ÛŒÚ©Ù†Ú¯ / ØªÚ¾ÛŒÙ„ÛŒØ§Úº" },
  "cat.other": { en: "Other Kharcha", ur: "Ø¯ÙˆØ³Ø±Ø§ Ø®Ø±Ú†Û" },

  "pcat.kirana": { en: "Kirana", ur: "Ú©Ø±ÛŒØ§Ù†Û" },
  "pcat.drinks": { en: "Drinks", ur: "Ù…Ø´Ø±ÙˆØ¨Ø§Øª" },
  "pcat.snacks": { en: "Snacks", ur: "Ø§Ø³Ù†ÛŒÚ©Ø³" },
  "pcat.cosmetics": { en: "Cosmetics", ur: "Ø®ÙˆØ¨ØµÙˆØ±ØªÛŒ" },
  "pcat.household": { en: "Household", ur: "Ú¯Ú¾Ø±ÛŒÙ„Ùˆ Ø³Ø§Ù…Ø§Ù†" },
  "pcat.electronics": { en: "Electronics", ur: "Ø§Ù„ÛŒÚ©Ù¹Ø±Ø§Ù†Ú©Ø³" },
  "pcat.other": { en: "Other", ur: "Ø¯ÙˆØ³Ø±Ø§" },

  "unit.Piece": { en: "Piece", ur: "Ø¹Ø¯Ø¯" },
  "unit.Pack": { en: "Pack", ur: "Ù¾ÛŒÚ©Ù¹" },
  "unit.Kg": { en: "Kg", ur: "Ú©Ù„Ùˆ" },
  "unit.Bag": { en: "Bag", ur: "Ø¨ÛŒÚ¯" },
  "unit.Bottle": { en: "Bottle", ur: "Ø¨ÙˆØªÙ„" },
  "unit.Liter": { en: "Liter", ur: "Ù„ÛŒÙ¹Ø±" },
  "unit.Dozen": { en: "Dozen", ur: "Ø¯Ø±Ø¬Ù†" },
  "unit.Box": { en: "Box", ur: "ÚˆØ¨Û" },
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
      aria-label="Language / Ø²Ø¨Ø§Ù†"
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
        Ø§Ø±Ø¯Ùˆ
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

