# SDMS — Sales & Distribution Management System
## Master Project File — Read This Before Touching Any Code

---

> ⚠️ **GIT RULE — READ FIRST, NO EXCEPTIONS**
>
> **DO NOT COMMIT TO `main` OR `dev` BRANCH.**
> **CREATE YOUR OWN BRANCH. EXAMPLE: `feature/your-name-module`**
> **ONLY MERGE YOUR BRANCH IN PERSON, PHYSICALLY IN FRONT OF AMANULLAH.**
> **IF YOU COMMIT DIRECTLY TO MAIN YOU WILL BREAK EVERYONE ELSE'S WORK.**

---

## Table of Contents

1. What Is This System (Plain English)
2. The Golden Rules (Never Break These)
3. User Roles
4. The Workflow (How Everything Connects)
5. Database Schema (Complete)
6. API Conventions (How Every API Must Be Written)
7. Status Enums & Constants
8. Folder Structure
9. Module Specs
10. What Is NOT Being Built (MVP Boundaries)
11. How To Run The Project Locally

---

## 1. What Is This System (Plain English)

This is a sales and distribution management system for a Pakistani distribution business.

Here is the real-world scenario this system replaces:

A salesman goes to a shop. He writes down what the shopkeeper wants on paper. He comes back to the office. He gives the paper to the manager. The manager checks if the stock is available. If yes, he stamps the invoice. The warehouse packs the goods. The salesman delivers them later and collects cash.

We are digitizing this exact process. Nothing more, nothing less.

- **Salesman** uses the app on his phone to create orders at the shop.
- **Manager** reviews orders on his laptop and approves or rejects them.
- **Admin** controls users, products, and sees all reports.
- The system tracks inventory, customer balances, payments, and audit history automatically.

That is the whole system. Everything else is extra.

---

## 2. The Golden Rules (Never Break These)

These are architectural decisions. If your code violates these, it will be rejected.

**Rule 1 — Salesman NEVER touches real stock.**
A salesman creates a draft order. That draft does NOT deduct any stock. Stock only changes when a Manager approves the invoice. No exceptions.

**Rule 2 — Manager approval is the single source of truth.**
An order only becomes real when a Manager approves it. Only then does an official invoice number get generated. Only then does stock go down.

**Rule 3 — Stock is ALWAYS calculated from transactions, never stored as a direct number.**
There is NO `stock = 500` column anywhere. Instead, there is a `stock_transactions` table. Current stock = SUM of all transactions for that product. Every stock movement (purchase, approved invoice, return, adjustment) creates a row in that table.

**Rule 4 — Approved invoices are immutable.**
Once an invoice is approved, nobody edits it. If something went wrong, you create a Return. You do not edit the original invoice.

**Rule 5 — Customer balance is ledger-based.**
We do not track which payment paid which invoice. We track: total invoiced to customer, total paid by customer. Outstanding = total invoiced - total paid. Simple.

**Rule 6 — Offline first.**
The salesman app must work without internet. Draft orders are saved locally (IndexedDB / localStorage). They sync when internet is available.

---

## 3. User Roles

Three roles are being built now. The database is designed to support five later.

| Role | What They Do |
|------|-------------|
| `ADMIN` | Full control. Manages users, products, customers, sees all reports, configures system. |
| `MANAGER` | Approves/rejects invoices. Monitors stock. Verifies payments. Views reports. |
| `SALESMAN` | Creates draft orders in the field. Collects payments. Syncs data. |
| `WAREHOUSE` | (Future) Views picking lists, updates stock readiness. |
| `DELIVERY` | (Future) Updates delivery status. |

---

## 4. The Workflow (How Everything Connects)

This is the order-to-cash chain. Every module fits somewhere in this chain.

```
Step 1  →  Salesman logs in on phone
Step 2  →  Salesman selects a Customer
Step 3  →  Salesman adds Products to cart with quantities and units
Step 4  →  Salesman generates a Sample Bill (NOT official, no stock change)
Step 5  →  Salesman submits the order  →  Status becomes PENDING_APPROVAL
Step 6  →  Order syncs to server (immediately if online, later if offline)
Step 7  →  Manager sees order in his dashboard
Step 8  →  Manager checks stock, customer balance, order details
Step 9a →  Manager APPROVES  →  Official invoice number generated, stock deducted, status = APPROVED
Step 9b →  Manager REJECTS   →  Reason logged, status = REJECTED, salesman notified
Step 10 →  Salesman delivers goods (warehouse has already released them)
Step 11 →  If goods not delivered  →  Salesman marks as RETURNED
Step 12 →  Salesman logs payment collected from customer
Step 13 →  Manager verifies payment  →  Status = VERIFIED or REJECTED
Step 14 →  Customer ledger updated automatically
Step 15 →  Reports and audit logs updated throughout
```

---

## 5. Database Schema (Complete)

This is the final schema. Use this exactly. Do not invent new tables or rename columns without discussing with Amanullah first.

The ORM is **Prisma**. The database is **PostgreSQL**.

All tables use `snake_case`. All IDs are `cuid()` strings (Prisma default).

---

### 5.1 Schema File Location

```
packages/db/prisma/schema.prisma
```

---

### 5.2 Complete Prisma Schema

```prisma
// packages/db/prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ─────────────────────────────────────────────
// ENUMS
// ─────────────────────────────────────────────

enum Role {
  ADMIN
  MANAGER
  SALESMAN
  WAREHOUSE   // future
  DELIVERY    // future
}

enum OrderStatus {
  DRAFT_LOCAL       // saved on device, not yet synced
  PENDING_APPROVAL  // synced, waiting for manager
  APPROVED          // manager approved, invoice generated
  REJECTED          // manager rejected
  RETURNED          // goods came back
}

enum PaymentStatus {
  PENDING_VERIFICATION
  VERIFIED
  REJECTED
}

enum PaymentMethod {
  CASH
  BANK_TRANSFER
  CHEQUE
  OTHER
}

enum StockTransactionType {
  PURCHASE          // stock came in
  INVOICE_DEDUCTION // stock went out (on invoice approval)
  RETURN            // stock came back
  ADJUSTMENT        // manual correction
}

enum UnitType {
  BASE      // smallest unit, e.g. Pack
  SECONDARY // middle unit, e.g. Box
  PRIMARY   // largest unit, e.g. Carton
}

enum AuditAction {
  USER_LOGIN
  USER_LOGOUT
  ORDER_CREATED
  ORDER_SUBMITTED
  ORDER_APPROVED
  ORDER_REJECTED
  ORDER_RETURNED
  INVOICE_GENERATED
  PAYMENT_LOGGED
  PAYMENT_VERIFIED
  PAYMENT_REJECTED
  STOCK_ADJUSTED
  PRODUCT_CREATED
  PRODUCT_UPDATED
  CUSTOMER_CREATED
  CUSTOMER_UPDATED
  USER_CREATED
  USER_UPDATED
}

// ─────────────────────────────────────────────
// USERS
// ─────────────────────────────────────────────

model User {
  id           String   @id @default(cuid())
  name         String
  email        String   @unique
  phone        String?
  passwordHash String
  role         Role     @default(SALESMAN)
  isActive     Boolean  @default(true)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  // relations
  ordersCreated    Order[]          @relation("OrderSalesman")
  ordersApproved   Order[]          @relation("OrderApprover")
  paymentsLogged   Payment[]        @relation("PaymentLogger")
  paymentsVerified Payment[]        @relation("PaymentVerifier")
  auditLogs        AuditLog[]
  stockAdjustments StockTransaction[] @relation("AdjustedBy")
}

// ─────────────────────────────────────────────
// PRODUCTS & UNITS
// ─────────────────────────────────────────────

// A product unit defines one way to sell/buy a product.
// Example: for "Surf Excel" you might have:
//   Unit 1: Pack   (baseRatio = 1)   — the BASE unit
//   Unit 2: Box    (baseRatio = 12)  — 1 Box = 12 Packs
//   Unit 3: Carton (baseRatio = 144) — 1 Carton = 12 Boxes = 144 Packs
//
// Stock is ALWAYS stored in BASE unit quantity internally.
// When someone orders 2 Cartons, we store 2*144 = 288 base units deducted.

model Product {
  id          String   @id @default(cuid())
  name        String
  sku         String   @unique
  description String?
  isActive    Boolean  @default(true)
  taxPercent  Decimal  @default(0) @db.Decimal(5, 2)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // relations
  units            ProductUnit[]
  orderItems       OrderItem[]
  stockTransactions StockTransaction[]
}

model ProductUnit {
  id         String   @id @default(cuid())
  productId  String
  unitName   String   // e.g. "Pack", "Box", "Carton"
  unitType   UnitType // BASE, SECONDARY, PRIMARY
  baseRatio  Int      // how many BASE units = 1 of this unit
  salePrice  Decimal  @db.Decimal(10, 2)
  costPrice  Decimal  @db.Decimal(10, 2)
  isDefault  Boolean  @default(false) // which unit shows by default in cart
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  // relations
  product    Product     @relation(fields: [productId], references: [id])
  orderItems OrderItem[]

  @@unique([productId, unitType]) // one BASE, one SECONDARY, one PRIMARY per product
}

// ─────────────────────────────────────────────
// STOCK TRANSACTIONS
// (Current stock = SUM of all baseQtyChange for a product)
// ─────────────────────────────────────────────

model StockTransaction {
  id              String               @id @default(cuid())
  productId       String
  type            StockTransactionType
  baseQtyChange   Int                  // positive = stock in, negative = stock out
  note            String?
  referenceId     String?              // orderId or other reference
  adjustedById    String?
  createdAt       DateTime             @default(now())

  // relations
  product     Product @relation(fields: [productId], references: [id])
  adjustedBy  User?   @relation("AdjustedBy", fields: [adjustedById], references: [id])
}

// ─────────────────────────────────────────────
// CUSTOMERS
// ─────────────────────────────────────────────

model Customer {
  id          String   @id @default(cuid())
  name        String
  phone       String   @unique
  address     String?
  area        String?  // route/area for salesman grouping
  creditLimit Decimal  @default(0) @db.Decimal(10, 2)
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // relations
  orders   Order[]
  payments Payment[]
}

// ─────────────────────────────────────────────
// ORDERS
// ─────────────────────────────────────────────

// An order starts as a draft on the salesman's device.
// It becomes an invoice only after manager approval.

model Order {
  id              String      @id @default(cuid())
  localId         String?     // the temp ID generated on the device offline e.g. "MOB-1234"
  customerId      String
  salesmanId      String
  status          OrderStatus @default(DRAFT_LOCAL)
  note            String?

  // approval fields (filled when manager acts)
  approverId      String?
  approvedAt      DateTime?
  rejectionReason String?

  // invoice fields (filled only after approval)
  invoiceNumber   String?     @unique // e.g. INV-2026-00045
  invoicedAt      DateTime?

  // totals (calculated and stored at submission time)
  subtotal        Decimal     @db.Decimal(10, 2) @default(0)
  taxAmount       Decimal     @db.Decimal(10, 2) @default(0)
  discountAmount  Decimal     @db.Decimal(10, 2) @default(0)
  totalAmount     Decimal     @db.Decimal(10, 2) @default(0)

  createdAt       DateTime    @default(now())
  updatedAt       DateTime    @updatedAt

  // relations
  customer  Customer    @relation(fields: [customerId], references: [id])
  salesman  User        @relation("OrderSalesman", fields: [salesmanId], references: [id])
  approver  User?       @relation("OrderApprover", fields: [approverId], references: [id])
  items     OrderItem[]
}

model OrderItem {
  id            String   @id @default(cuid())
  orderId       String
  productId     String
  productUnitId String   // which unit was selected (Box, Carton, Pack)
  quantity      Int      // quantity in the selected unit
  baseQty       Int      // quantity converted to base unit (for stock deduction)
  unitPrice     Decimal  @db.Decimal(10, 2) // price at time of order
  discountPct   Decimal  @default(0) @db.Decimal(5, 2)
  taxPct        Decimal  @default(0) @db.Decimal(5, 2)
  lineTotal     Decimal  @db.Decimal(10, 2)
  createdAt     DateTime @default(now())

  // relations
  order       Order       @relation(fields: [orderId], references: [id])
  product     Product     @relation(fields: [productId], references: [id])
  productUnit ProductUnit @relation(fields: [productUnitId], references: [id])
}

// ─────────────────────────────────────────────
// INVOICE COUNTER
// Used to generate sequential invoice numbers like INV-2026-00045
// ─────────────────────────────────────────────

model InvoiceCounter {
  id        String @id @default(cuid())
  year      Int    @unique
  lastValue Int    @default(0)
}

// ─────────────────────────────────────────────
// PAYMENTS
// Customer ledger: total paid vs total owed
// Payments are NOT linked to specific invoices
// ─────────────────────────────────────────────

model Payment {
  id           String        @id @default(cuid())
  customerId   String
  amount       Decimal       @db.Decimal(10, 2)
  method       PaymentMethod @default(CASH)
  note         String?
  status       PaymentStatus @default(PENDING_VERIFICATION)
  loggedById   String        // salesman who logged it
  verifiedById String?       // manager who verified it
  verifiedAt   DateTime?
  createdAt    DateTime      @default(now())
  updatedAt    DateTime      @updatedAt

  // relations
  customer   Customer @relation(fields: [customerId], references: [id])
  loggedBy   User     @relation("PaymentLogger", fields: [loggedById], references: [id])
  verifiedBy User?    @relation("PaymentVerifier", fields: [verifiedById], references: [id])
}

// ─────────────────────────────────────────────
// AUDIT LOGS
// Every important action creates a row here
// ─────────────────────────────────────────────

model AuditLog {
  id          String      @id @default(cuid())
  userId      String
  action      AuditAction
  entityType  String?     // "Order", "Payment", "Product" etc.
  entityId    String?     // the ID of the thing that was acted on
  meta        Json?       // any extra info, e.g. old value vs new value
  ipAddress   String?
  createdAt   DateTime    @default(now())

  // relations
  user User @relation(fields: [userId], references: [id])
}
```

---

### 5.3 Schema Explanation (Plain English Per Table)

**`User`** — Every person who logs in. Has a role. `passwordHash` stores the bcrypt hash, never the real password.

**`Product`** — A product like "Surf Excel 1kg". Has a SKU (unique code), tax percent, active/inactive flag.

**`ProductUnit`** — Each product can have up to 3 units (Pack, Box, Carton). `baseRatio` tells the system how many base units equal 1 of this unit. `salePrice` and `costPrice` are per unit. Stock math always uses `baseRatio`.

**`StockTransaction`** — Every stock movement. `baseQtyChange` is positive (stock in) or negative (stock out). To get current stock of a product: `SELECT SUM(base_qty_change) FROM stock_transactions WHERE product_id = ?`. Never store stock as a number anywhere else.

**`Customer`** — The shops the salesman visits. Has phone (unique), area/route, credit limit.

**`Order`** — One order from salesman. Starts as `DRAFT_LOCAL`. Has a `localId` (generated offline on device). Gets an official `invoiceNumber` only after approval. `totalAmount` is stored at submission time (not recalculated later).

**`OrderItem`** — Line items in the order. Stores which unit was chosen, quantity in that unit, and `baseQty` (quantity × baseRatio). `lineTotal` is stored directly.

**`InvoiceCounter`** — One row per year. When a new invoice is approved, we increment `lastValue` and format it as `INV-2026-00045`. This is done in a database transaction to avoid duplicate numbers.

**`Payment`** — Salesman logs cash collected. Manager verifies it. Amount is added to customer's paid total. No link to specific invoices.

**`AuditLog`** — Every significant action (login, approval, payment, etc.) gets a row here. `meta` is a JSON field for storing before/after values or other context.

---

### 5.4 How To Calculate Customer Balance

```
Total Invoiced = SUM(orders.total_amount WHERE customer_id = X AND status = 'APPROVED')
Total Paid     = SUM(payments.amount WHERE customer_id = X AND status = 'VERIFIED')
Outstanding    = Total Invoiced - Total Paid
```

### 5.5 How To Calculate Current Stock

```
Current Stock (base units) = SUM(stock_transactions.base_qty_change WHERE product_id = X)

To display in Cartons (if 1 Carton = 144 base units):
  Display Qty = Current Stock / 144
```

### 5.6 How Invoice Numbers Are Generated

When manager approves an order (inside a database transaction):

```
1. SELECT year = current year (e.g. 2026)
2. SELECT last_value FROM invoice_counters WHERE year = 2026  (lock the row)
3. new_value = last_value + 1
4. UPDATE invoice_counters SET last_value = new_value WHERE year = 2026
5. invoiceNumber = "INV-" + year + "-" + String(new_value).padStart(5, "0")
   e.g. "INV-2026-00045"
6. UPDATE orders SET invoice_number = invoiceNumber, status = "APPROVED" ...
7. INSERT INTO stock_transactions (negative qty for each item)
8. INSERT INTO audit_log
9. COMMIT
```

All 9 steps happen in ONE database transaction. If any step fails, everything rolls back.

---

## 6. API Conventions (How Every API Must Be Written)

Every API must follow this format exactly. This ensures all APIs work the same way.

### 6.1 Base URL

```
/api/v1/
```

### 6.2 Authentication

Every protected route requires this header:

```
Authorization: Bearer <jwt_token>
```

The JWT payload contains:

```json
{
  "userId": "clxxx...",
  "role": "SALESMAN",
  "email": "salesman@company.com"
}
```

### 6.3 Standard Success Response

```json
{
  "success": true,
  "data": { ... }
}
```

For lists:

```json
{
  "success": true,
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 150
  }
}
```

### 6.4 Standard Error Response

```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "You do not have permission to do this."
  }
}
```

Common error codes:

| Code | Meaning |
|------|---------|
| `UNAUTHORIZED` | Not logged in or bad token |
| `FORBIDDEN` | Logged in but wrong role |
| `NOT_FOUND` | Resource does not exist |
| `VALIDATION_ERROR` | Bad input from client |
| `CONFLICT` | Duplicate (e.g. email already exists) |
| `INSUFFICIENT_STOCK` | Not enough stock for this order |
| `SERVER_ERROR` | Unexpected crash |

### 6.5 HTTP Methods

| Action | Method |
|--------|--------|
| Get list | GET |
| Get one | GET |
| Create | POST |
| Update | PATCH |
| Delete/Deactivate | DELETE or PATCH isActive=false |
| Approve | PATCH /orders/:id/approve |
| Reject | PATCH /orders/:id/reject |

---

## 7. Status Enums & Constants

Copy these exactly in your code. Do not invent different strings.

```typescript
// packages/types/index.ts

export const ORDER_STATUS = {
  DRAFT_LOCAL: "DRAFT_LOCAL",
  PENDING_APPROVAL: "PENDING_APPROVAL",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  RETURNED: "RETURNED",
} as const;

export const PAYMENT_STATUS = {
  PENDING_VERIFICATION: "PENDING_VERIFICATION",
  VERIFIED: "VERIFIED",
  REJECTED: "REJECTED",
} as const;

export const PAYMENT_METHOD = {
  CASH: "CASH",
  BANK_TRANSFER: "BANK_TRANSFER",
  CHEQUE: "CHEQUE",
  OTHER: "OTHER",
} as const;

export const ROLES = {
  ADMIN: "ADMIN",
  MANAGER: "MANAGER",
  SALESMAN: "SALESMAN",
  WAREHOUSE: "WAREHOUSE",
  DELIVERY: "DELIVERY",
} as const;

export const STOCK_TX_TYPE = {
  PURCHASE: "PURCHASE",
  INVOICE_DEDUCTION: "INVOICE_DEDUCTION",
  RETURN: "RETURN",
  ADJUSTMENT: "ADJUSTMENT",
} as const;

export const UNIT_TYPE = {
  BASE: "BASE",
  SECONDARY: "SECONDARY",
  PRIMARY: "PRIMARY",
} as const;
```

---

## 8. Folder Structure

```
SEmainApp2/
├── apps/
│   ├── web/                    ← Next.js frontend
│   │   └── src/
│   │       ├── pages/
│   │       │   ├── api/        ← Backend API routes (Next.js API routes)
│   │       │   ├── admin/      ← Admin module pages
│   │       │   ├── manager/    ← Manager module pages
│   │       │   ├── salesman/   ← Salesman module pages
│   │       │   └── login/      ← Auth pages
│   │       └── core/
│   │           ├── components/
│   │           │   ├── customers/  ← Customer UI components
│   │           │   ├── products/   ← Product UI components
│   │           │   ├── orders/     ← Order/cart UI components
│   │           │   ├── invoice/    ← Invoice UI components
│   │           │   ├── payments/   ← Payment UI components
│   │           │   └── reports/    ← Report UI components
│   │           └── lib/
│   │               ├── rbac.ts     ← Role-based access control helpers
│   │               └── sync/       ← Offline sync logic
│   └── electron/               ← DO NOT TOUCH for MVP
├── packages/
│   ├── db/
│   │   └── prisma/
│   │       └── schema.prisma   ← DO NOT EDIT WITHOUT TELLING AMANULLAH
│   ├── types/
│   │   └── index.ts            ← Shared types used across the project
│   └── validators/
│       └── index.ts            ← Zod validation schemas for all API inputs
└── PROJECT.md                  ← THIS FILE — READ ONLY, EDITED BY AMANULLAH ONLY
```

---

## 9. Module Specs

The project is split into the following modules. Each module has a defined scope, the DB tables it reads/writes, and the API routes it owns.

---

### M1 — Admin Module

**What this module builds:**
- Admin dashboard page (overview stats)
- User management (list users, create user, deactivate user)
- View all audit logs

**DB Tables READ:**
`User`, `AuditLog`, `Order`, `Payment`, `Customer`, `Product`

**DB Tables WRITTEN:**
`User` (create, update isActive), `AuditLog` (read only)

**API Routes:**
```
GET    /api/v1/admin/users           ← list all users
POST   /api/v1/admin/users           ← create a user
PATCH  /api/v1/admin/users/:id       ← update user (name, role, isActive)
GET    /api/v1/admin/audit-logs      ← list audit logs (with filters)
GET    /api/v1/admin/stats           ← dashboard numbers
```

**Rules:**
- Only users with role `ADMIN` can access any `/admin/*` route
- When creating a user, hash the password with bcrypt before saving
- Deactivating a user sets `isActive = false`, does NOT delete the row
- Stats endpoint returns: total orders today, pending approvals count, outstanding balance total, active salesmen count

---

### M2 — Shared UI & Frontend Shell

**What this module builds:**
- Shared layout: Sidebar, TopBar, Navbar, responsive shell
- Login page UI (connects to auth API from M5)
- Shared reusable components: Button, Input, Modal, Table, Badge, LoadingSpinner
- Theme/dark-light mode (optional but good)
- RoleGate component (shows/hides UI based on role)

**DB Tables READ:** None directly (UI only)

**Rules:**
- The RoleGate component receives `allowedRoles: Role[]` as a prop. If current user's role is not in the list, render nothing or a "not authorized" message.
- All forms must show loading state while submitting
- All API errors must show as toast notifications
- Mobile-first: test everything on 375px wide screen first

---

### M3 — Product & Customer Module

**What this module builds:**
- Product CRUD pages (list, add, edit, toggle active)
- Product unit management (add units to product with baseRatio and prices)
- Customer CRUD pages (list, add, edit, toggle active)
- Customer detail page showing balance

**DB Tables READ:**
`Product`, `ProductUnit`, `Customer`, `Order`, `Payment`, `StockTransaction`

**DB Tables WRITTEN:**
`Product`, `ProductUnit`, `Customer`

**API Routes:**
```
GET    /api/v1/products              ← list (with units)
POST   /api/v1/products              ← create product
PATCH  /api/v1/products/:id          ← update product
DELETE /api/v1/products/:id          ← deactivate (set isActive=false)
POST   /api/v1/products/:id/units    ← add unit to product
PATCH  /api/v1/products/units/:unitId ← update unit
GET    /api/v1/customers             ← list customers
POST   /api/v1/customers             ← create customer
PATCH  /api/v1/customers/:id         ← update customer
GET    /api/v1/customers/:id         ← single customer with balance + history
```

**Rules:**
- Every product must have exactly ONE unit with `unitType = BASE`
- `baseRatio` for BASE unit must always be `1`
- When creating a product, you must create at least the BASE unit in the same request
- Customer balance endpoint must return: `totalInvoiced`, `totalPaid`, `outstanding`
- Stock for a product = `SUM(base_qty_change) FROM stock_transactions WHERE product_id = X`
- ADMIN and MANAGER can create/edit products and customers. SALESMAN can only read.

---

### M4 — Salesman Mobile Module & Cart

**What this module builds:**
- Salesman: Customer list page (select customer for order)
- Salesman: New order page with cart (add products, select unit, enter quantity)
- Sample bill preview (not official, just a print preview)
- Submit order for approval
- Salesman: My orders list (shows their own orders and statuses)
- Offline draft saving (localStorage for now)

**DB Tables READ:**
`Customer`, `Product`, `ProductUnit`, `Order`, `OrderItem`

**DB Tables WRITTEN:**
`Order`, `OrderItem`

**API Routes:**
```
POST   /api/v1/orders                ← create/submit order
GET    /api/v1/orders/mine           ← salesman's own orders
GET    /api/v1/orders/:id            ← single order detail
```

**Rules:**
- When salesman submits, status must be set to `PENDING_APPROVAL`
- `localId` is generated on device: format `MOB-` + random 6 digits. Store it in the order.
- `baseQty` in OrderItem = `quantity × productUnit.baseRatio`. Calculate this on the backend too, never trust client.
- `lineTotal` = `(unitPrice × quantity) × (1 - discountPct/100) × (1 + taxPct/100)`
- `subtotal`, `taxAmount`, `discountAmount`, `totalAmount` must all be calculated on backend at submission
- Draft orders (before submission) live only in localStorage on the device, not in the database. Only submitted orders go to the database.
- SALESMAN can only see their own orders. MANAGER and ADMIN see all.

---

### M5 — Authentication & RBAC

**What this module builds:**
- Login API endpoint
- JWT generation and validation
- Middleware: `requireAuth` (checks token valid)
- Middleware: `requireRole(...roles)` (checks role)
- Password hashing on user creation
- Auth context on frontend (stores user + token)

**DB Tables READ:**
`User`

**DB Tables WRITTEN:**
`User` (passwordHash on creation), `AuditLog` (on login/logout)

**API Routes:**
```
POST   /api/v1/auth/login            ← email + password → JWT token
POST   /api/v1/auth/logout           ← logs the action (JWT is stateless, just log it)
GET    /api/v1/auth/me               ← returns current user from token
```

**Rules:**
- NEVER store plain text password. Always bcrypt hash it. Use `bcrypt.hash(password, 10)`.
- JWT secret comes from `process.env.JWT_SECRET`. Never hardcode it.
- JWT expiry: `7d` (7 days)
- JWT payload must include: `{ userId, role, email }`
- `requireAuth` middleware: extracts token from `Authorization: Bearer <token>` header. If missing or invalid → 401 UNAUTHORIZED.
- `requireRole("ADMIN", "MANAGER")` middleware: runs AFTER `requireAuth`. Checks `req.user.role`. If not in list → 403 FORBIDDEN.
- Every login creates an `AuditLog` row with action `USER_LOGIN`

---

### M6 — Manager Module & Invoice System

**What this module builds:**
- Manager dashboard (pending approvals count, today's stats)
- Manager: Pending orders list
- Manager: Order detail page (view items, customer info, stock availability hint)
- Manager: Approve button → generates official invoice
- Manager: Reject button → requires reason text
- Invoice detail page (printable)

**DB Tables READ:**
`Order`, `OrderItem`, `Customer`, `Product`, `ProductUnit`, `StockTransaction`, `InvoiceCounter`

**DB Tables WRITTEN:**
`Order` (status, invoiceNumber, approverId, approvedAt, rejectionReason), `StockTransaction` (INVOICE_DEDUCTION on approval), `InvoiceCounter`, `AuditLog`

**API Routes:**
```
GET    /api/v1/manager/orders        ← list pending orders
PATCH  /api/v1/orders/:id/approve    ← approve order (generates invoice)
PATCH  /api/v1/orders/:id/reject     ← reject with reason
GET    /api/v1/invoices/:id          ← invoice detail (approved orders only)
GET    /api/v1/invoices              ← list of all approved invoices
```

**Rules:**
- Approval MUST happen in a single database transaction:
  1. Lock `InvoiceCounter` row for current year
  2. Increment `lastValue`
  3. Format invoice number: `INV-{year}-{lastValue padded to 5 digits}`
  4. Update `Order`: status=APPROVED, invoiceNumber, approverId, approvedAt, invoicedAt
  5. Insert one `StockTransaction` row per `OrderItem` with `type=INVOICE_DEDUCTION` and `baseQtyChange = -item.baseQty`
  6. Insert `AuditLog` row
  7. Commit
- If any step fails → rollback everything
- Before approving, check if `InvoiceCounter` row exists for this year. If not, create it first.
- Only MANAGER and ADMIN can approve/reject
- Rejected orders need `rejectionReason` (required, minimum 5 characters)
- Once APPROVED or REJECTED, an order cannot be approved/rejected again

---

### M9 — Payment Module

**What this module builds:**
- Salesman: Log payment page (select customer, enter amount, method, note)
- Manager: Payment verification list
- Manager: Verify or reject a payment
- Customer outstanding balance display

**DB Tables READ:**
`Payment`, `Customer`, `Order`, `User`

**DB Tables WRITTEN:**
`Payment`, `AuditLog`

**API Routes:**
```
POST   /api/v1/payments              ← salesman logs a payment
GET    /api/v1/payments              ← list payments (manager sees all, salesman sees own)
PATCH  /api/v1/payments/:id/verify   ← manager verifies
PATCH  /api/v1/payments/:id/reject   ← manager rejects
GET    /api/v1/customers/:id/balance ← returns totalInvoiced, totalPaid, outstanding
```

**Rules:**
- `loggedById` = current user's ID from JWT
- `status` is always `PENDING_VERIFICATION` when created
- Only MANAGER and ADMIN can verify/reject payments
- Balance calculation:
  - `totalInvoiced` = SUM of `orders.totalAmount` WHERE `customerId = X` AND `status = APPROVED`
  - `totalPaid` = SUM of `payments.amount` WHERE `customerId = X` AND `status = VERIFIED`
  - `outstanding` = `totalInvoiced - totalPaid`
- Always log payment verification in `AuditLog`

---

### M10 — Reports Module

**What this module builds:**
- Daily sales report (total orders, total invoiced, by salesman)
- Outstanding balances report (list of customers with outstanding > 0)
- Salesman performance report
- Product movement report (which products are selling most)

**DB Tables READ:**
`Order`, `OrderItem`, `Customer`, `Payment`, `User`, `Product`, `StockTransaction`

**DB Tables WRITTEN:** None

**API Routes:**
```
GET    /api/v1/reports/daily-sales          ← query param: date
GET    /api/v1/reports/outstanding          ← customers with balance > 0
GET    /api/v1/reports/salesman-performance ← query params: from, to
GET    /api/v1/reports/product-movement     ← query params: from, to
```

**Rules:**
- Only ADMIN and MANAGER can access all report endpoints
- All date filtering uses `createdAt` unless specified
- Reports return raw data; charts are rendered on the frontend
- Never return more than 500 rows without pagination

---

### M11 — Database Schema & Seed

**What this module builds:**
- Final Prisma schema (already provided above in this file — copy it exactly)
- All database migrations
- Seed file with test data
- Data dictionary (brief explanation of every column)

**Files owned:**
```
packages/db/prisma/schema.prisma
packages/db/prisma/migrations/
packages/db/prisma/seed.ts
packages/types/index.ts
```

**Seed data must include:**
- 1 Admin user
- 2 Manager users
- 3 Salesman users
- 10 Products (each with 3 units: Pack, Box, Carton)
- 5 Customers
- Some stock transactions to give products starting stock
- A few sample orders in different statuses

**Rules:**
- The schema is the source of truth. Any proposed change must go through Amanullah first.
- Run `npx prisma migrate dev --name init` to create the first migration.
- Run `npx prisma generate` after any schema change.
- Share the updated schema file in the group immediately after any change.
- All passwords in seed data must be bcrypt hashed. Never plain text. Use this seed password for all test users: `Test@1234`

---

### M12 — QA & Validators

**What this module builds:**
- Input validators for all API routes (using `zod`)
- Test cases for each module
- Security checks (try SQL injection, try accessing MANAGER route as SALESMAN, etc.)

**Files owned:**
```
packages/validators/index.ts
```

**Rules:**
- Use `zod` for all validation schemas
- Export one schema per API request body. Example: `export const createOrderSchema = z.object({...})`
- Other modules import and use these validators in their API routes
- Write at least 5 test cases per major module

---

### M13 — DevOps

**What this module builds:**
- `.env.example` file with all required environment variables
- Docker Compose setup for local development (PostgreSQL container)
- GitHub Actions CI pipeline (runs build check on every PR)
- Deployment to cloud (Render or Railway — free tier)
- README with step-by-step setup instructions

**Files owned:**
```
infra/docker-compose.yml
.env.example
.github/workflows/ci.yml
README.md (root level)
```

**Required environment variables:**
```env
DATABASE_URL=postgresql://user:pass@localhost:5432/sdms
JWT_SECRET=your-super-secret-key-here
NODE_ENV=development
NEXT_PUBLIC_API_URL=http://localhost:3000
```

---

### M14 — Documentation

**What this module builds:**
- SRS document (Software Requirements Specification)
- User Manual (one section per role)
- API documentation (Swagger/OpenAPI or simple Markdown)
- Final presentation slides
- 2-3 minute demo video script

**Files owned:**
```
docs/SRS.md
docs/user-manual.md
docs/api-docs.md
docs/presentation/
```

---

## 10. What Is NOT Being Built (MVP Boundaries)

Do not build these. Do not start these. Do not spend time thinking about these. If you have free time, help someone else debug.

- ❌ Bluetooth sync
- ❌ GPS tracking / route optimization
- ❌ Barcode scanning
- ❌ Native Android app (Capacitor is future scope)
- ❌ Electron desktop app (already in repo but ignore for now)
- ❌ Email/SMS notifications
- ❌ Payment gateway integration
- ❌ AI sales predictions
- ❌ Multi-warehouse routing
- ❌ Customer self-service portal
- ❌ Accounting software integration (QuickBooks, etc.)
- ❌ Multi-language (Urdu) — only English for MVP

---

## 11. How To Run The Project Locally

Every contributor must be able to run the project. Follow these steps exactly.

**Prerequisites:**
- Node.js v18 or higher
- pnpm installed: `npm install -g pnpm`
- Docker Desktop installed (for the database)

**Step 1 — Clone the repo**
```bash
git clone <repo-url>
cd SEmainApp2
```

**Step 2 — Create your .env file**
```bash
cp .env.example apps/web/.env.local
# then edit .env.local and fill in values
```

**Step 3 — Start the database**
```bash
cd infra
docker-compose up -d
# this starts a PostgreSQL database on port 5432
```

**Step 4 — Install dependencies**
```bash
cd ..  # back to root
pnpm install
```

**Step 5 — Set up the database**
```bash
cd packages/db
npx prisma migrate dev --name init
npx prisma db seed
# this creates all tables and adds test data
```

**Step 6 — Start the web app**
```bash
cd apps/web
pnpm dev
# open http://localhost:3000
```

**Test login credentials (after seed):**
```
Admin:    admin@sdms.com     / Test@1234
Manager:  manager@sdms.com   / Test@1234
Salesman: salesman@sdms.com  / Test@1234
```

---

*Last updated: May 2026*
*This file is maintained by Amanullah. Do not edit it directly. Raise issues in the group chat.*
test word
