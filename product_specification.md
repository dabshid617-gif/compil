🧾 Product Specification — Somalia POS System (Odoo-style + Offline + Supabase)
📌 Product Name

DukaPOS — Smart POS + Inventory for Somalia Businesses

🎯 Goal

Build a modern POS that works:

Online ✅

Offline ✅

Syncs with Supabase ✅

Supports mobile money ✅

Uses role-based security like Odoo ✅

Works Web + Tablet + Android devices ✅

👥 Target Users
Role	Features
Business Owner	Dashboard, accounting, reports
Cashier	POS checkout, receipt, orders
Store Manager	Inventory, price editing, staff roles
Sales Agent	Mobile POS mode
✨ Core Features
1) POS Checkout

Product grid + category navigation

Search & barcode scan

Add/remove items

Edit quantity

Price change (with permission)

Discounts (line & order)

Notes on items & order

Park/Hold orders

Merge orders

Multi-cashier switch

Offline ready

2) Payment Processing

Supports:

Method	Details
Cash	default
Mobile Money	EVC+, ZAAD, Edahab, WAAFI
Card	via external terminal
Split payments	Cash + mobile
Store credit	if balance >= total
Gift card / voucher	code redeem

Receipt features:

Thermal printer receipt

Download PDF

Send to WhatsApp / SMS

Reprint past receipts

QR code receipt ID

3) Customer Management

Add by name + phone

View purchase history

Loyalty points earn & redeem

Store credit balance + limit

4) Products & Inventory

Product list & variants

Multi-warehouse stock

Auto-deduct on sale

Stock alerts

Barcode printing

Cost & price per item

Tax support (VAT ready)

5) Offline Mode

Cached products, customers, pricing

Local DB (IndexedDB / SQLite)

Create sales offline

Print receipts offline

Auto sync when online returns

Sync order + payments + stock updates

6) Sync System
Layer	Technology
Cloud master DB	Supabase Postgres
Local cache	IndexedDB / SQLite
Realtime update	Supabase realtime channels
Auth	Supabase Auth
Conflict logic	Latest timestamp wins
7) Staff & Roles
Role	Access
Cashier	Make sales
Supervisor	Discounts, refund
Manager	Edit price, end shift
Admin	Everything

Login options:

Pin code

Phone OTP

Device lock

8) Daily Operations

End-of-day report

Cash drawer summary

Refund & return

Expense logging

Shift closing approval

9) UI Style

Inspired by Odoo POS

Touch-friendly

Tab-friendly

Light / Dark theme

Arabic + Somali language support

🧠 System Architecture
✅ Cloud DB = Supabase PostgreSQL

Tables:

products
product_variants
categories
prices
customers
orders
order_items
payments
inventory_logs
store_credits
loyalty_points
staff
roles
device_logs

✅ Local DB (Offline)

Store locally:

Table	Purpose
cached_products	offline catalog
cached_customers	offline customers
unsynced_orders	offline transactions
unsynced_stock_updates	inventory changes

Local storage tech:

Web → IndexedDB (Dexie.js)

Mobile → SQLite

✅ Sync Logic

Order creation offline

Save → unsynced_orders
Deduct local stock
Mark "pending_sync"


When online

Push unsynced orders → Supabase
Push inventory changes
Fetch updated stock
Resolve conflicts
Mark orders as synced


Conflict rule: server timestamp wins

✅ Identifiers

All orders use UUID, generated offline:

Format:

storeID-timestamp-uuid

✅ Security

Supabase RLS per business

Staff role permissions

Device ID tracking

Offline mode still requires cached token

📊 Reporting

Daily sales summary

Payment type breakdown

Cash drawer close

Top selling items

Stock movement report

Credit & loyalty balance

📱 Supported Devices
Device	Support
Windows POS	✅
Android Tablet POS	✅
iPad	✅
Browser POS	✅
Thermal printers	✅
Barcode scanners	✅
🌍 Local Adaptation (Somalia)

Somali language

Mobile money payments

VAT optional

Cash rounding option

Multi-currency support (USD / SOS)

🧩 Future Extensions

Restaurant mode + table layout

Delivery & rider module

E-commerce sync

SMS marketing

Integrated expense & accounting module (like Odoo)

✅ This Specification Covers

✔ POS functions like Odoo
✔ Offline architecture
✔ Supabase sync design
✔ Somalia payment support
✔ Local DB flow
✔ User roles
✔ Receipt logic

This is production-grade specification.

🔥 Next Step: What do you want now?

Reply with which kit you want:

#	Deliverable
1️⃣ Supabase DB schema SQL	
2️⃣ ERD diagram	
3️⃣ Offline DB code (Dexie.js)	
4️⃣ Sync engine code (JS)	
5️⃣ React POS UI starter (Odoo-style)	
6️⃣ Hardware printing integration	
7️⃣ Mobile money API flow	
8️⃣ Flutter version spec	
9️⃣ N8N workflow for receipts & sync alerts