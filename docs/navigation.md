# SDMS — Navigation & Sitemap Specification
## Master Navigation File — Read This Before Building Any Route or Layout

---

> ⚠️ **NAVIGATION RULE — READ FIRST, NO EXCEPTIONS**
>
> **DO NOT add, remove, or rename any navigation item without updating this file.**
> **Every page route, every sidebar item, every mobile tab must be defined here first.**
> **Access control is enforced per role. If a route is not listed for a role, it must be blocked.**

---

## Table of Contents

1. System States & User Roles
2. Master Route Registry (Every Route in the App)
3. Constant Navigation Labels (The Standard Menu Vocabulary)
4. Public (Unauthenticated) Navigation
5. Admin Role — Full Navigation Tree
6. Manager Role — Full Navigation Tree
7. Salesman Role — Full Navigation Tree
8. Chairman Role — Full Navigation Tree
9. Shared Navigation Components
   - 9.1 Desktop Sidebar (All Roles)
   - 9.2 Top Header Bar (All Roles)
   - 9.3 Mobile Hamburger Drawer
   - 9.4 Salesman / Chairman Bottom Tab Bar
10. Access Control Rules (RBAC by Route)
11. Redirect & Guard Behaviors
12. Page-Level Layout Specifications (Per Role & Route)
    - 12.1 Admin Pages
    - 12.2 Manager Pages
    - 12.3 Salesman Pages
    - 12.4 Public Pages
13. Navigation State Management
14. Do's and Don'ts

---

## 1. System States & User Roles

The application has **5 distinct navigation states**. Each determines which sidebar items, top bar elements, and pages the user can see and access.

| State | Who | Primary Device | Sidebar Type | Mobile Nav Type |
|:------|:----|:---------------|:-------------|:----------------|
| **Public** | Unauthenticated visitor | Any | None | Top navbar only |
| **Admin** | System administrator | Desktop | Dark sidebar (full) | Hamburger drawer |
| **Manager** | Operations manager | Desktop / Tablet | Dark sidebar (full) | Hamburger drawer |
| **Salesman** | Field sales agent | Mobile (primary) | Hidden on mobile | Bottom tab bar |
| **Chairman** | Owner / oversight role | Mobile (primary) | Hidden on mobile | Hamburger drawer |

---

## 2. Master Route Registry (Every Route in the App)

Every route that exists in `apps/web/src/pages/` is listed below with its ownership and access level.

### Public Routes (No Auth Required)
| Route | Page File | Description |
|:------|:----------|:------------|
| `/` | `pages/index.tsx` | Landing / Home page |
| `/about` | `pages/about.tsx` | About the system |
| `/login` | `pages/login/index.tsx` | Sign-in form |

### Admin Routes (Role: ADMIN only)
| Route | Page File | Description |
|:------|:----------|:------------|
| `/admin/dashboard` | `pages/admin/dashboard.tsx` | Admin overview KPIs and audit log |
| `/admin/users` | `pages/admin/users/index.tsx` | List all system users |
| `/admin/users/[id]` | `pages/admin/users/[id].tsx` | View/Edit a single user |
| `/admin/products` | `pages/admin/products/index.tsx` | Product list with stock levels |
| `/admin/products/new` | `pages/admin/products/new.tsx` | Create new product form |
| `/admin/products/[id]` | `pages/admin/products/[id].tsx` | Edit product + manage units |
| `/admin/customers` | `pages/admin/customers/index.tsx` | Customer list |
| `/admin/customers/new` | `pages/admin/customers/new.tsx` | Add new customer form |
| `/admin/customers/[id]` | `pages/admin/customers/[id].tsx` | Edit customer details |
| `/admin/customers/[id]/ledger` | `pages/admin/customers/[id]/ledger.tsx` | Customer ledger + balance |
| `/admin/inventory` | `pages/admin/inventory.tsx` | Stock transaction log |

### Manager Routes (Role: MANAGER, ADMIN)
| Route | Page File | Description |
|:------|:----------|:------------|
| `/manager/dashboard` | `pages/manager/dashboard.tsx` | Manager KPIs, pending approvals |
| `/manager/orders` | `pages/manager/orders/index.tsx` | All orders (filterable) |
| `/manager/orders/[id]` | `pages/manager/orders/[id].tsx` | Order detail + approve/reject |
| `/manager/invoices` | `pages/manager/invoices/index.tsx` | Approved invoice list (Godown Summary) |
| `/manager/invoices/[id]` | `pages/manager/invoices/[id].tsx` | Single invoice detail (printable) |
| `/manager/payments` | `pages/manager/payments/index.tsx` | Payment verification queue |
| `/manager/reports/sales` | `pages/manager/reports/sales/index.tsx` | Daily sales report |
| `/manager/reports/outstanding` | `pages/manager/reports/outstanding/index.tsx` | Customer outstanding balances |

### Salesman Routes (Role: SALESMAN, MANAGER, ADMIN)
| Route | Page File | Description |
|:------|:----------|:------------|
| `/salesman/dashboard` | `pages/salesman/dashboard.tsx` | Salesman daily summary |
| `/salesman/customers` | `pages/salesman/customers/index.tsx` | Customer list for order creation |
| `/salesman/orders` | `pages/salesman/orders/index.tsx` | Salesman's own order history |
| `/salesman/orders/new` | `pages/salesman/orders/new.tsx` | Create new order (cart) |
| `/salesman/orders/[id]` | `pages/salesman/orders/[id].tsx` | Order detail view |
| `/salesman/payments` | `pages/salesman/payments/index.tsx` | Salesman's payment history |
| `/salesman/payments/new` | `pages/salesman/payments/new/index.tsx` | Log a new payment |

### Shared Routes (Accessible by multiple roles)
| Route | Page File | Roles | Description |
|:------|:----------|:------|:------------|
| `/invoices` | `pages/invoices/index.tsx` | MANAGER, ADMIN | Master invoice list |
| `/invoices/[id]` | `pages/invoices/[id].tsx` | MANAGER, ADMIN, SALESMAN | Invoice detail/print |

---

## 3. Constant Navigation Labels (The Standard Menu Vocabulary)

These are the **exact display strings** used for every navigation item across ALL roles. Do not rename them. Do not use synonyms. These must be pixel-identical everywhere: sidebar, drawer, breadcrumb, page title.

| Display Label | Icon (Lucide) | Concept |
|:-------------|:-------------|:--------|
| `Dashboard` | `LayoutDashboard` | Role-specific home overview |
| `Godown Summary` | `Warehouse` | Stock / warehouse inventory view |
| `Invoices` | `FileText` | List of invoices (approved orders) |
| `New Invoice / Sale` | `FilePlus` | Create a new order/invoice |
| `Purchase from Supplier` | `Truck` | Inbound stock purchase entry |
| `Orders` | `ShoppingCart` | All orders (manager view) |
| `Pending Approvals` | `Clock` | Orders awaiting manager action |
| `Payments` | `CreditCard` | Payment list or verification queue |
| `Customers` | `Users` | Customer directory |
| `Products & Stock` | `Package` | Product catalog + inventory |
| `User Management` | `UserCog` | System user CRUD (Admin only) |
| `Reports` | `BarChart3` | Analytics and reports submenu |
| `Audit Logs` | `ClipboardList` | System audit trail (Admin only) |
| `Settings` | `Settings` | System configuration (Admin only) |
| `My Orders` | `ClipboardList` | Salesman's own submitted orders |
| `Record Payment` | `CreditCard` | Log a cash/cheque/bank payment |
| `Notifications` | `Bell` | Order status updates for salesman |
| `Logout` | `LogOut` | End session |

---

## 4. Public (Unauthenticated) Navigation

### What Users See Before Logging In
These pages must work **without any authentication check**. Never redirect a visitor away from `/`, `/about`, or `/login` to a login screen.

### 4.1 Public Top Navbar Layout

```
┌────────────────────────────────────────────────────────────────┐
│  [SDMS Logo + Name]      [Home]  [About]      [Sign In →]      │
└────────────────────────────────────────────────────────────────┘
```

- **Logo**: Left-aligned. Text: "SDMS" in `headline-sm` (Hanken Grotesk 18px Bold), color `#022448`.
- **Nav Links** (center or right depending on space): `Home`, `About` — `body-md` (Inter 14px), color `#374151`. Active link: `color #022448`, underline.
- **Sign In Button**: Primary button style (right-aligned). Label: "Sign In".
- **Mobile**: Logo left, hamburger right. Hamburger opens a simple dropdown showing: Home, About, Sign In.

### 4.2 Public Pages

**Home Page (`/`)**:
- Full-width marketing page.
- No sidebar. Public navbar at top.
- Shows system overview: what SDMS does, 3 role cards (Admin, Manager, Salesman), key features.
- CTA button: "Sign In" leading to `/login`.

**About Page (`/about`)**:
- Static informational page.
- No sidebar. Public navbar at top.
- Describes the system, team, and purpose.

**Login Page (`/login`)**:
- No sidebar. Public navbar hidden. Just the centered login card on `#faf9fc` background.
- Card contains: SDMS logo at top, "Welcome back" heading, email field, password field, "Sign In" primary button.
- Below card: No "Sign up" link (system is invite-only, accounts are created by Admin).
- On successful login: Redirect to role-specific dashboard:
  - ADMIN → `/admin/dashboard`
  - MANAGER → `/manager/dashboard`
  - SALESMAN → `/salesman/dashboard`

---

## 5. Admin Role — Full Navigation Tree

### 5.1 Desktop Sidebar (Admin)

```
SDMS Core                          [Logo + Name]
─────────────────────────────────
📊 Dashboard                       /admin/dashboard
👥 User Management                 /admin/users
📦 Products & Stock                /admin/products
🧑 Customers                       /admin/customers
📈 Reports              ▸          (submenu, see below)
📋 Audit Logs                      /admin/audit-logs (or /admin/inventory for now)
⚙️ Settings                         (system config, future)
─────────────────────────────────
[Godown Mini Widget]
─────────────────────────────────
🚪 Logout
```

**Reports Submenu** (expands inline in sidebar or shows in top navbar dropdown):
```
  ↳ Daily Sales Report             /manager/reports/sales
  ↳ Outstanding Balances           /manager/reports/outstanding
  ↳ Salesman Performance           (future)
  ↳ Product Movement               (future)
```

### 5.2 Top Header Bar Dropdowns (Admin)

The admin top bar has a horizontal menu of dropdown categories:

| Dropdown | Sub-items |
|:---------|:----------|
| **Overview** | Admin Home, Go-down Summary, Live Activity |
| **Users** | All Users List, Create User, Edit User |
| **Inventory** | Products List, Add Product, Unit Manager |
| **Reports** | Daily Sales, Salesman Performance, Product Movement |
| **Audit** | Full Audit Trail, Filtered by User, Filtered by Action |
| **System** | System Settings, Role Permissions, Data Health |

### 5.3 Admin Dashboard Page (`/admin/dashboard`)

**Layout:**
```
Page Header:
  Title:        "Control & Oversight Hub"
  Subtitle:     "System-wide infrastructure, audit, and user management."
  Right CTA:    None (read-only dashboard)

KPI Cards Row (3 cards):
  Card 1:       Total Orders Today
  Card 2:       Pending Approvals
  Card 3:       Active Salesmen

Below KPIs:
  Full-width table: "Audit Trail Logs" (last 20 actions across the system)
  Columns: Timestamp | User | Action | Entity | Details
```

### 5.4 User Management Page (`/admin/users`)

**Layout:**
```
Page Header:
  Title:        "User Management"
  Subtitle:     "Create, edit, and deactivate system users."
  Right CTA:    "New User" (Primary button → opens modal)

Table:
  Columns: Name | Email | Role Badge | Status Badge | Last Login | Actions (Edit, Deactivate)
  Filters above table: Role dropdown, Status dropdown, Search input
  Row click: Navigate to /admin/users/[id]
```

**New User Modal:**
- Fields: Full Name, Email, Phone (optional), Role (select), Password (auto-generated, shown once)
- Password is bcrypt-hashed on save. Never stored plain text.

### 5.5 Products & Stock Page (`/admin/products`)

**Layout:**
```
Page Header:
  Title:        "Products & Stock"
  Subtitle:     "Manage product catalog, units, and inventory levels."
  Right CTA:    "Add Product" (Primary button → /admin/products/new)

Table:
  Columns: SKU | Product Name | Units (Pack/Box/Carton badges) | Current Stock | Status | Actions
  Stock column: shows base-unit total, auto-calculated from stock_transactions SUM
  Filters: Search, Active/Inactive toggle
  Row click: /admin/products/[id]
```

### 5.6 Customers Page (`/admin/customers`)

**Layout:**
```
Page Header:
  Title:        "Customers"
  Subtitle:     "Manage customer accounts and credit limits."
  Right CTA:    "Add Customer" (Primary button → /admin/customers/new)

Table:
  Columns: Name | Phone | Area/Route | Credit Limit | Outstanding Balance | Status | Actions
  Outstanding Balance: color-coded (green = 0, amber = some, red = over limit)
  Row click: /admin/customers/[id] (customer detail with ledger tab)
```

---

## 6. Manager Role — Full Navigation Tree

### 6.1 Desktop Sidebar (Manager)

```
SDMS Core                          [Logo + Name]
─────────────────────────────────
📊 Dashboard                       /manager/dashboard
🏭 Godown Summary                  /manager/invoices  (filtered view - see spec below)
📄 Invoices                        /manager/invoices
🛒 Orders                ▸         (submenu)
💳 Payment Verification            /manager/payments
🚚 Purchase from Supplier          (future page, placeholder)
📈 Reports               ▸         (submenu)
─────────────────────────────────
[Godown Mini Widget - stock bars]
─────────────────────────────────
🚪 Logout
```

**IMPORTANT - New Invoice / Sale placement:**
```
Under the "Invoices" section or as a top-level sidebar item above "Orders":
  📄 Invoices                      /manager/invoices
  ➕ New Invoice / Sale             /salesman/orders/new (managers can also create)
  🛒 Orders                        /manager/orders
```
"New Invoice / Sale" must appear **above** "Orders" in the sidebar list.

**Orders Submenu:**
```
  ↳ Pending Approvals              /manager/orders?status=PENDING_APPROVAL
  ↳ All Orders                     /manager/orders
  ↳ Approved Invoices              /manager/invoices
```

**Reports Submenu:**
```
  ↳ Daily Sales Report             /manager/reports/sales
  ↳ Outstanding Balances           /manager/reports/outstanding
```

### 6.2 Top Header Bar Dropdowns (Manager)

| Dropdown | Sub-items |
|:---------|:----------|
| **Dashboard** | Manager Home, Pending Approvals, Urgent, Godown Summary, Today's KPIs |
| **Orders** | Pending Orders, Order Detail, Approve Order, Reject Order, All Orders |
| **Payments** | Payments Queue, Verify Payment, Reject Payment, Payment History |
| **Inventory** | Stock Levels, Stock by Product, Transaction Log, Low Stock Alerts |
| **Analytics** | Daily Sales, Salesman Performance, Outstanding Balances |
| **Team** | Salesman List, Individual Stats, Route Summary |

### 6.3 Manager Dashboard Page (`/manager/dashboard`)

**Layout:**
```
Page Header:
  Title:        "Operations Hub"
  Subtitle:     "Approve orders, verify payments, and monitor inventory."
  Right CTA:    "New Invoice / Sale" (Primary button → /salesman/orders/new)

KPI Cards Row (3 cards):
  Card 1:       Pending Approvals (count, urgent = highlighted amber/red)
  Card 2:       Today's Total Sales (PKR amount)
  Card 3:       Payments Awaiting Verification

Below KPIs (two-column grid):
  Left Col:     "Pending Orders" table (top 5, with Approve/Reject quick actions)
  Right Col:    "Godown Mini Chart" (warehouse capacity bars) + "Top Salesman Today"
```

### 6.4 Godown Summary Page (`/manager/invoices` — filtered view)

This is the most detailed and important page for the Manager role.

**Layout:**
```
Page Header:
  Title:        "Godown Summary"
  Subtitle:     "Warehouse inventory, stock levels, and invoice details."
  Right CTA:    "Export" (Secondary button, optional future)

FILTERS ROW (top of content, below page header):
  ┌──────────────────────────────────────────────────────┐
  │ [Date Range: Today ▼]  [Salesman: All ▼]  [Apply]   │
  └──────────────────────────────────────────────────────┘
  - Date Range: defaults to "Today". Options: Today, Yesterday, This Week, This Month, Custom Range.
  - Salesman Filter: defaults to "All". Dropdown of all active salesmen.
  - Apply button triggers data refresh.

DEFAULT STATE (when page first loads):
  - Date filter = Today
  - Shows: Invoices created TODAY
  - Shows: Most active salesman TODAY (by order count)

SECTION 1 — Warehouse Capacity Cards (2-col grid):
  Card 1: "Warehouse Capacity"
    - Progress bars: Main Warehouse %, Secondary Stock %, Buffer Zone %
    - Below bars: Total SKUs, Low Stock Items, Total Capacity, Utilized
  Card 2: "Invoice Range Details"
    - Start Invoice # (first of filtered range)
    - End Invoice # (last of filtered range)
    - Total Invoices in range
    - Pending Invoices count

SECTION 2 — Salesman Performance Table:
  Title:        "Salesman Activity"
  Columns:      # | Salesman Name | Zone/Area | Orders Today | Sales (PKR) | Status
  Default:      Sorted by most orders today (descending)
  Status badge: Active / On Leave / Inactive

SECTION 3 — Invoice List Table (main content):
  Title:        "Invoices" (filtered by selected date + salesman)
  Columns:      Invoice # | Customer | Salesman | Items | Total (PKR) | Date | Status | Actions
  Default sort: Newest first
  Row click:    Navigate to /manager/invoices/[id]
  Quick action: "View" button on each row
```

### 6.5 Order Detail & Approval Page (`/manager/orders/[id]`)

**Layout:**
```
Page Header:
  Title:        "Order #[localId or orderId]"
  Subtitle:     "Submitted by [Salesman Name] on [Date]"
  Right Buttons: "Approve" (Primary) + "Reject" (Danger) — only if status is PENDING_APPROVAL

TWO-COLUMN LAYOUT:
  Left Col (60%):
    - Order Items Table:
        Columns: Product | Unit | Qty | Unit Price | Discount | Tax | Line Total
    - Order Totals Summary:
        Subtotal | Tax Amount | Discount | Total Amount

  Right Col (40%):
    - Customer Info Card:
        Name, Phone, Area, Outstanding Balance, Credit Limit
    - Stock Availability Hint Card:
        For each product: "Available Stock: X units" (auto-calculated)
        Red warning if stock < order quantity
    - Order Status Timeline:
        Created → Pending Approval → [Approved / Rejected]

APPROVE ACTION:
  Clicking "Approve":
  - Generates invoice number (INV-YYYY-NNNNN format)
  - Shows confirmation modal: "Approve and generate invoice INV-2026-00045?"
  - On confirm: POST to /api/orders/[id]/approve
  - On success: Shows success toast + redirects to /manager/invoices/[newInvoiceId]

REJECT ACTION:
  Clicking "Reject":
  - Opens modal with textarea: "Reason for rejection (required, min 5 chars)"
  - Confirm button: "Reject Order"
  - On confirm: POST to /api/orders/[id]/reject
  - On success: Shows warning toast + redirects back to /manager/orders
```

### 6.6 Payment Verification Page (`/manager/payments`)

**Layout:**
```
Page Header:
  Title:        "Payment Verification"
  Subtitle:     "Review and verify payments logged by salesmen."

Filters:
  Status: [All | Pending | Verified | Rejected], Date Range, Salesman

Table:
  Columns: Customer | Amount (PKR) | Method Badge | Logged By | Date | Status | Actions
  Quick actions: "Verify" (green ghost button) + "Reject" (red ghost button) per row
  Row click: Expands inline detail or navigates to detail view
```

---

## 7. Salesman Role — Full Navigation Tree

### 7.1 Desktop Sidebar (Salesman — rarely used, but must exist)

```
SDMS Sales                         [Logo + Name in green accent]
─────────────────────────────────
🏠 Dashboard                       /salesman/dashboard
➕ New Invoice / Sale               /salesman/orders/new    ← PRIMARY ACTION
📋 My Orders                       /salesman/orders
💳 Record Payment                  /salesman/payments/new
👥 Customers                       /salesman/customers
🔔 Notifications                   (future, or inline in header)
─────────────────────────────────
[Today's Summary Mini Widget]
  Sales: PKR X
  Orders submitted: N
  Pending approvals: N
─────────────────────────────────
🚪 Logout
```

### 7.2 Mobile Bottom Tab Bar (Salesman — PRIMARY NAVIGATION)

The Salesman's primary device is a phone. The bottom tab bar is their main navigation system.

```
┌───────────────────────────────────────────────────────────────┐
│  🏠          👥         🛒 [+]       📋          💳           │
│  Home    Customers   New Order   My Orders   Payments         │
└───────────────────────────────────────────────────────────────┘
```

**Tab Item Specs:**
- Height: `56px` total tab bar
- Each tab: Icon (`20px`) + Label (`10px` bold) stacked vertically
- Active tab: color `#022448`, icon filled variant
- Inactive tab: color `#9ca3af`
- **New Order tab** (center, `🛒`): Slightly raised button (`-8px` translateY), filled primary background (`#022448`), white icon, circular shape (`48px` diameter). Acts as the FAB (Floating Action Button). Badge shows cart item count.

**Tab Mapping:**
| Tab | Icon | Route | Role Access |
|:----|:-----|:------|:------------|
| Home | `Home` | `/salesman/dashboard` | SALESMAN |
| Customers | `Users` | `/salesman/customers` | SALESMAN |
| New Order | `Plus` (FAB) | `/salesman/orders/new` | SALESMAN |
| My Orders | `ClipboardList` | `/salesman/orders` | SALESMAN |
| Payments | `CreditCard` | `/salesman/payments` | SALESMAN |

### 7.3 Salesman Dashboard Page (`/salesman/dashboard`)

**Layout — Mobile First:**
```
Page Header (compact on mobile):
  Title:        "Good morning, [Name]"
  Subtitle:     Today's date

QUICK STATS (2×2 grid on mobile, 4 cards in a row on desktop):
  Card 1:       Orders Today (count)
  Card 2:       Total Sales Today (PKR)
  Card 3:       Pending Approvals (count) — amber highlight if > 0
  Card 4:       Approved Today (count)

QUICK ACTIONS SECTION:
  Title:        "Quick Actions"
  Two large touch-friendly buttons:
    [➕ New Invoice / Sale]   [💳 Record Payment]

RECENT ORDERS SECTION:
  Title:        "My Recent Orders"
  Shows last 5 orders with: Customer Name, Amount, Status badge, Date
  "View All" link → /salesman/orders

NOTIFICATIONS SECTION (bottom):
  Shows last 2 order status updates (Approved / Rejected)
  "View All Notifications" link
```

### 7.4 New Order / Cart Page (`/salesman/orders/new`)

This is the most used page for salesmen. Must be fully mobile-optimized.

**Layout — Mobile:**
```
STEP INDICATOR:
  "Step 1 of 3" progress bar at top (or 3 circular steps on desktop)
  Steps: [1. Select Customer] → [2. Add Products] → [3. Review & Submit]

STEP 1 — Select Customer:
  Search bar (full width, 48px height on mobile)
  Customer list (scrollable):
    Each item: Customer Name, Area, Outstanding Balance (color-coded), Phone
    Tap to select → advances to Step 2
  "Add New Customer" ghost button at bottom (Admin/Manager only, not salesman)

STEP 2 — Add Products (Cart):
  Search bar for products (full width)
  Product list with unit selector:
    Each item: Product Name, SKU
    Tap to expand: shows unit options (Pack / Box / Carton) with price
    Quantity stepper: [−] [input] [+] (48px min height for touch)
  Cart Summary (sticky at bottom of screen):
    "X items in cart — PKR Y,YYY" + "Next →" button

STEP 3 — Review & Submit:
  Customer Info Card (compact)
  Order Items list (read-only)
  Totals section: Subtotal, Tax, Discount, Total
  Note field (optional textarea)
  Two buttons at bottom:
    "Save as Draft" (secondary, saves to localStorage)
    "Submit for Approval" (primary, POST to /api/orders)

DRAFT BEHAVIOR:
  Drafts are saved to localStorage with key: `sdms_draft_[localId]`
  localId format: MOB-XXXXXX (random 6 digits)
  Draft shows a banner at top of /salesman/dashboard: "You have 1 unsaved draft"
  Tapping banner resumes the draft
```

---

## 8. Chairman Role — Full Navigation Tree

The Chairman has **identical data access as Manager** but the interface is designed exclusively for mobile consumption. No additional pages are created — existing Manager pages are reused with mobile-optimized layouts.

### 8.1 Chairman Navigation Structure

- Uses the **Hamburger Drawer** (NOT the bottom tab bar — Chairman needs overview, not salesman-style quick actions).
- Drawer contains the same items as Manager sidebar.
- All pages render in mobile-optimized layout (single column, large touch targets, compact tables).

### 8.2 Chairman Drawer Menu

```
[☰ Open Drawer]  ←── Top-left in header

DRAWER CONTENT (identical to Manager sidebar items):
  📊 Dashboard
  🏭 Godown Summary
  📄 Invoices
  🛒 Orders / Pending Approvals
  💳 Payment Verification
  📈 Reports ▸
  ─────────────────────
  🚪 Logout
```

---

## 9. Shared Navigation Components

### 9.1 Desktop Sidebar (All Authenticated Roles)

Refer to `design.md` Section 8.6 for visual specifications. The following defines the behavioral rules:

- **Active State**: The sidebar item matching the current route (`router.pathname`) receives the active style. Exact match preferred; prefix match for nested routes (e.g., `/admin/products/new` activates `Products & Stock`).
- **Hover State**: All items have hover state except the currently active item.
- **Expanded Submenus**: Items with submenu arrows (`▸`) expand inline with a smooth `max-height` transition when clicked. Only one submenu open at a time (accordion pattern).
- **Logout Position**: Always at the very bottom, separated by a `1px` top border from the rest of the sidebar.
- **Godown Mini Widget**: Shown for Admin and Manager roles only. Positioned between the main nav items and the Logout button. Shows condensed warehouse capacity bars. "View Full Details" button links to Godown Summary page.

### 9.2 Top Header Bar (All Authenticated Roles)

- **Breadcrumb**: Shows current page hierarchy. Max 2 levels. Format: `Section > Page Name`.
- **Notifications Bell**: Shows unread count badge. Clicking opens a dropdown panel (max 5 recent notifications, "View All" link at bottom).
- **Role Badge**: Always visible. Cannot be hidden or removed.
- **Profile Avatar Dropdown**: Opens on click with: User name, Role badge, Divider, "Profile" link, "Settings" link (Admin only), Divider, "Logout" button.

### 9.3 Mobile Hamburger Drawer

- **Trigger**: `Menu` icon (Lucide, 24px) in the top-left of the mobile header.
- **Width**: `280px`.
- **Animation**: Slides in from left. Background overlay (`rgba(0,0,0,0.4)`) fades in simultaneously.
- **Close Triggers**: Click on overlay, press Escape key, or tap any navigation link inside the drawer.
- **Content**: Identical to the role's desktop sidebar (same items, same order, same active state).
- **Bottom**: Logout button always visible at bottom of drawer, regardless of scroll position.

### 9.4 Salesman / Chairman Bottom Tab Bar

- **Applies to**: Salesman role (primary). Chairman role uses Hamburger Drawer instead.
- **Position**: `fixed` at bottom. Z-index above page content, below modals.
- **Safe Area**: Add `padding-bottom: env(safe-area-inset-bottom)` for iOS home indicator space.
- **Active State**: Determined by current route. Exact match per tab route.
- **New Order FAB**: Tapping it always navigates to `/salesman/orders/new` and resets any existing draft (with confirmation if draft is not empty).

---

## 10. Access Control Rules (RBAC by Route)

Every route must check the user's role from the JWT token via `requireRole()` middleware. Any unauthorized access attempt must redirect immediately.

| Route Pattern | ADMIN | MANAGER | SALESMAN | Public |
|:-------------|:-----:|:-------:|:--------:|:------:|
| `/` | ✅ | ✅ | ✅ | ✅ |
| `/about` | ✅ | ✅ | ✅ | ✅ |
| `/login` | ✅ | ✅ | ✅ | ✅ |
| `/admin/*` | ✅ | ❌ | ❌ | ❌ |
| `/manager/*` | ✅ | ✅ | ❌ | ❌ |
| `/salesman/*` | ✅ | ✅ | ✅ | ❌ |
| `/invoices/*` | ✅ | ✅ | ✅ (own only) | ❌ |
| `/api/v1/admin/*` | ✅ | ❌ | ❌ | ❌ |
| `/api/v1/orders` (POST) | ✅ | ✅ | ✅ | ❌ |
| `/api/v1/orders/[id]/approve` | ✅ | ✅ | ❌ | ❌ |
| `/api/v1/payments/[id]/verify` | ✅ | ✅ | ❌ | ❌ |

---

## 11. Redirect & Guard Behaviors

### 11.1 Unauthenticated User Tries to Access Protected Route
- Redirect to `/login`
- After login, redirect back to the originally requested URL (`?callbackUrl=`)
- Do NOT show a "You are not authorized" page for this case — just silently redirect to login.

### 11.2 Authenticated User Tries to Access Wrong Role's Route
- Example: A SALESMAN navigating to `/admin/users`
- Show a proper **403 Forbidden** page with a message and a "Go to Dashboard" button.
- Do NOT redirect silently — the user must understand they are in the wrong area.

### 11.3 Authenticated User Visits `/login`
- Redirect to their role's dashboard:
  - ADMIN → `/admin/dashboard`
  - MANAGER → `/manager/dashboard`
  - SALESMAN → `/salesman/dashboard`

### 11.4 After Logout
- Clear JWT token from localStorage/cookies.
- Redirect to `/login`.
- Do NOT redirect to `/` (home page) — always go to login after logout.

### 11.5 Route Not Found (404)
- Show a 404 page with: "Page not found" heading, short message, and a "Go to Dashboard" button (or "Go to Home" if not logged in).

---

## 12. Page-Level Layout Specifications (Per Role & Route)

### 12.1 Admin Pages

**`/admin/dashboard`** — Desktop only recommended:
- 3-column KPI grid at top.
- Full-width audit trail table below.
- No mobile-specific optimizations needed (Admin uses desktop).

**`/admin/users`** — Table-heavy page:
- Full-width table with search + filter bar above.
- "New User" button opens a modal (not a new page).
- Deactivate toggles a status badge inline (no page reload needed).

**`/admin/products`** — Complex page:
- Table with expandable rows (clicking a row shows unit sub-rows: Pack, Box, Carton with their prices).
- Stock column calculated in real-time from API.
- "Add Product" opens `/admin/products/new` as a full page (not modal — form is complex).

**`/admin/customers`** — Table with balance data:
- Outstanding Balance column is color-coded: `#10b981` (zero), `#f59e0b` (partial), `#ef4444` (over limit).
- Row click → `/admin/customers/[id]` with two tabs: "Details" and "Ledger".

### 12.2 Manager Pages

**`/manager/dashboard`** — High-priority operational view:
- Must load in under 1 second (no heavy charts on initial load).
- "Pending Approvals" KPI card: if count > 0, the card has an amber border pulse animation.
- Pending orders table: Shows max 5 rows with inline Approve/Reject buttons (no page navigation needed for quick decisions).

**`/manager/invoices` (Godown Summary)** — Most visited Manager page:
- See full spec in Section 6.4 above.
- Filter row must be sticky below the page header so it stays visible while scrolling the tables.

**`/manager/orders/[id]`** — Decision-making page:
- Must clearly show: Order details, customer balance, and stock availability side-by-side.
- Approve and Reject buttons must be visually prominent (top of page, right-aligned, full-sized buttons — not small or hidden).
- If order is already APPROVED or REJECTED, the action buttons are hidden and a status banner is shown instead.

### 12.3 Salesman Pages

**All Salesman pages**: Must be fully usable on a 375px wide screen (iPhone SE size). Test all layouts at 375px.

**`/salesman/orders/new` (Cart)**:
- The step indicator must always be visible at the top.
- Product search must debounce by 300ms to avoid excessive API calls.
- Quantity stepper minimum tap target: `48px × 48px`.
- Total summary bar at the bottom must be sticky (fixed) above the keyboard on mobile.
- If the user leaves mid-cart, show a browser confirmation dialog ("You have unsaved items").

**`/salesman/dashboard`**:
- "New Invoice / Sale" and "Record Payment" quick action buttons must be at least `56px` tall for easy thumb tap.
- Recent orders list uses compact cards (not a table) on mobile.

### 12.4 Public Pages

**`/login`**:
- The email input must be type `email` with `autocomplete="email"`.
- The password input must be type `password` with `autocomplete="current-password"`.
- The "Sign In" button spans full width of the card.
- On error: A red error banner appears above the form (not inside it) with the message from the API.
- Input fields shake animation on error (150ms, `translateX(±6px)`, 3 cycles).

---

## 13. Navigation State Management

### 13.1 Active Route Detection
- Use `useRouter().pathname` from Next.js.
- For sidebar active state: use `pathname.startsWith(item.href)` for parent items, exact match for leaf items.
- The active sidebar item must be re-evaluated on every route change.

### 13.2 Scroll Position
- When navigating between pages, scroll position resets to top (`window.scrollTo(0, 0)` on route change).
- Exception: When returning from a detail page to a list page, attempt to restore scroll position using `sessionStorage`.

### 13.3 Drawer / Mobile State
- The mobile drawer is CLOSED by default on every page load.
- Drawer state is local (`useState`) — it does not persist across page navigations.
- The bottom tab bar active state must match the current route (re-evaluated on route change, not just on tab click).

### 13.4 Unsaved Draft Detection (Salesman Cart)
- On every page load for the Salesman role, check `localStorage` for any key matching `sdms_draft_*`.
- If found, show a persistent banner at the top of the Salesman dashboard: `"You have an unsaved draft order. [Resume Draft →]"`
- Banner is dismissible (user can close it, but draft is still in localStorage until submitted or explicitly discarded).

---

## 14. Do's and Don'ts

### ✅ DO

- Always use the labels defined in Section 3 (Constant Navigation Labels). Exact spelling.
- Always enforce RBAC at both the page level (frontend guard) AND the API level (backend middleware).
- Always redirect to role-specific dashboard after login, not a generic home page.
- Always show a loading state during route transitions (page-level thin progress bar).
- Always include "Logout" at the bottom of every sidebar and drawer.
- On mobile, always make tap targets minimum `48px` in height.
- Always show the Role Badge in the top header so the user always knows their role.
- Always preserve the sidebar active state visually while on sub-pages of a section.

### ❌ DON'T

- Don't use a router path like `/dashboard` without a role prefix. Every dashboard route has a role prefix (`/admin/dashboard`, `/manager/dashboard`, `/salesman/dashboard`).
- Don't show the Admin's sidebar items to a Manager. Role isolation is absolute.
- Don't use `window.location.href` for navigation. Use `router.push()` from Next.js.
- Don't close the mobile drawer before the navigation animation starts — let the drawer close during or after the route transition.
- Don't allow a Salesman to see another salesman's orders, payments, or customer notes.
- Don't put "Settings" in any role's navigation except ADMIN.
- Don't use browser `alert()` or `confirm()`. Use modal dialogs and toast notifications instead.
- Don't hardcode the active sidebar item. Always derive it from the current route.
- Don't forget to handle the empty state for every list page (no orders, no customers, no invoices, etc.).

---

*Last updated: June 2026*
*This file is the navigation source of truth for SDMS. Any new page or route must be added here before being built.*
