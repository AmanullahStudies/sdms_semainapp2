# SDMS — Design System Specification
## Master Design File — Read This Before Building Any UI

---

> ⚠️ **DESIGN RULE — READ FIRST, NO EXCEPTIONS**
>
> **DO NOT invent new colors, fonts, border-radius, or spacing values.**
> **Every visual decision is defined here. If something is not here, ask before building.**
> **Consistency is the highest priority. A mismatched button ruins the entire interface.**

---

## Table of Contents

1. Brand Identity & Visual Direction
2. Color System
3. Typography System
4. Spacing, Grid & Shape System
5. Elevation & Shadow System
6. Icon System
7. Component Library
   - 7.1 Buttons
   - 7.2 Inputs & Form Controls
   - 7.3 Badges & Status Pills
   - 7.4 Cards & Containers
   - 7.5 Data Tables
   - 7.6 Sidebar (Desktop)
   - 7.7 Top Header / Navbar
   - 7.8 Modals & Dialogs
   - 7.9 Dropdowns & Menus
   - 7.10 Toast Notifications
   - 7.11 Loading & Skeleton States
   - 7.12 KPI / Stats Cards
   - 7.13 Empty States
   - 7.14 Page Headers
8. Page Layout Architecture
9. Animation & Transition Rules
10. Responsive Breakpoints
11. Do's and Don'ts

---

## 1. Brand Identity & Visual Direction

SDMS is a **B2B corporate operations tool** for the Pakistani distribution sector. The interface must feel like a premium, serious business tool — not a consumer app or portfolio site. Visual references: **Linear** (structured hierarchy, dense tables), **QuickBooks** (operational dashboards), **Notion** (clean typography, neutral palettes).

### The Three Core Principles

**Principle 1 — Operational Density**
Every screen must show the maximum useful information without clutter. Avoid wasting space on oversized hero images, excessive padding, or decorative elements that add no functional value. Users need data, not decoration.

**Principle 2 — Structural Clarity**
Visual hierarchy is created through typography size/weight and `1px` border lines, NOT heavy shadows or colorful backgrounds. Use tonal backgrounds (`#faf9fc` shell vs `#ffffff` cards) to create depth. Shadows are reserved for floating elements only (dropdowns, modals).

**Principle 3 — Predictable Consistency**
A Manager using the app daily must instantly know where every button, label, and column will be. Same layout. Same positions. Same colors. Every time. Role changes only affect which items are **visible**, never how they **look**.

---

## 2. Color System

### 2.1 Brand Colors

| Token | Hex | Where It Is Used |
|:------|:----|:-----------------|
| `primary` | `#022448` | Active sidebar item text/icon, primary action buttons, main page headings, active state indicators |
| `primary-container` | `#1e3a5f` | Hover background on primary buttons, selected item backgrounds, sidebar active item hint |
| `secondary` | `#535f72` | Sub-headings, inactive tab text, secondary label text, placeholder icons |
| `on-primary` | `#ffffff` | Text and icons placed on top of `primary` backgrounds |
| `inverse-primary` | `#adc8f5` | Active sidebar item text/icon on the dark sidebar background |

### 2.2 Surface & Background Colors

| Token | Hex | Usage |
|:------|:----|:------|
| `background` | `#faf9fc` | Outermost application shell. Applied to `<body>`. |
| `surface` | `#ffffff` | Cards, tables, modals, form panels — anything sitting on top of the background. |
| `surface-container` | `#eeedf1` | Input fields, disabled states, secondary panel zones within a card. |
| `surface-container-low` | `#f4f3f7` | Alternating table rows, list item hover backgrounds. |
| `sidebar-bg` | `#1e2a3b` | The permanent left sidebar dark background. |
| `sidebar-active-bg` | `rgba(173,200,245,0.12)` | Background of the currently active sidebar navigation item. |
| `border-neutral` | `#e5e7eb` | Card borders, divider lines, form input outlines, table row separators. |

### 2.3 Semantic / Status Colors

These colors are used **strictly** for status and health indicators. Never use them for decoration. Always apply the 3-part pattern: background tint + text color + border.

| Status | Background | Text | Border | Use For |
|:-------|:-----------|:-----|:-------|:--------|
| **Approved / Success** | `#d1fae5` | `#065f46` | `#6ee7b7` | Approved invoices, verified payments, Active user status |
| **Pending / Warning** | `#fef3c7` | `#92400e` | `#fcd34d` | Pending approvals, payments awaiting verification |
| **Rejected / Error** | `#fee2e2` | `#991b1b` | `#fca5a5` | Rejected orders, failed payments, critical stock alerts |
| **Draft / Neutral** | `#f3f4f6` | `#374151` | `#d1d5db` | Draft local orders not yet submitted to server |
| **Returned / Info** | `#dbeafe` | `#1e40af` | `#93c5fd` | Returned goods, informational notices |

### 2.4 Neutral Gray Scale

| Token | Hex | Usage |
|:------|:----|:------|
| `gray-50` | `#f9fafb` | Alternating table row backgrounds, hovered list items |
| `gray-100` | `#f3f4f6` | Disabled button/input backgrounds, chip backgrounds |
| `gray-200` | `#e5e7eb` | Card borders, dividers, default input borders |
| `gray-300` | `#d1d5db` | Secondary borders, drag handles |
| `gray-400` | `#9ca3af` | Placeholder text in inputs, ghost icons |
| `gray-500` | `#6b7280` | Helper text, timestamps, caption text, column headers |
| `gray-700` | `#374151` | Secondary body text, form labels, inactive nav labels |
| `gray-800` | `#1f2937` | Primary body text, table cell content |
| `gray-900` | `#111827` | Bold headings on light backgrounds |

### 2.5 Color Usage Rules
- **Never** use raw Tailwind defaults (`blue-500`, `green-500`, `red-500`). Use the tokens above.
- **Never** use background color alone to convey status — always pair with text color + border.
- **Always** maintain WCAG AA contrast: minimum 4.5:1 for normal text, 3:1 for large text.
- The only `rgba()` values allowed are: sidebar overlay backgrounds and the active sidebar item background.

---

## 3. Typography System

### 3.1 Font Families

```css
/* Add to globals.css or _document.tsx */
@import url('https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@600;700&family=Inter:wght@400;500;600&display=swap');

font-family: 'Hanken Grotesk', system-ui, sans-serif; /* headings only */
font-family: 'Inter', system-ui, sans-serif;           /* everything else */
```

- **Hanken Grotesk**: Used exclusively for page titles and section headings (H1, H2). Never for body text, labels, or buttons.
- **Inter**: Used for all body copy, buttons, labels, form fields, table cells, captions, and badge text.
- **Tabular Numerals**: All currency and quantity columns must use `font-variant-numeric: tabular-nums` (Tailwind: `tabular-nums` class) so numbers stay column-aligned.

### 3.2 Type Scale

| Class | Font | Size | Line-H | Weight | Letter Spacing | Used For |
|:------|:-----|:-----|:-------|:-------|:---------------|:---------|
| `display-lg` | Hanken Grotesk | 32px | 40px | 700 | -0.02em | Landing/hero sections (rare) |
| `headline-md` | Hanken Grotesk | 24px | 32px | 600 | -0.01em | Primary page title (H1, one per page) |
| `headline-sm` | Hanken Grotesk | 18px | 24px | 600 | 0 | Card titles, section headings (H2) |
| `body-lg` | Inter | 16px | 24px | 400 | 0 | Explanatory text, large input context |
| `body-md` | Inter | 14px | 20px | 400 | 0 | Default body, table cells, form values |
| `body-sm` | Inter | 13px | 18px | 400 | 0 | Helper text, captions, timestamps |
| `label-lg` | Inter | 14px | 20px | 600 | 0 | Button text, form field labels |
| `label-md` | Inter | 12px | 16px | 600 | 0.05em | Table column headers, badge text, tags |
| `mono-label` | Inter | 12px | 16px | 500 | 0 | Invoice numbers (INV-2026-00045), serials |

### 3.3 Typography Placement Rules

- **Page Title (H1):** `headline-md` · one per page · left-aligned · below it a subtitle in `body-sm` `#6b7280`.
- **Card / Section Title (H2):** `headline-sm` · left-aligned inside cards or panels.
- **Table Column Headers:** `label-md` · UPPERCASE · `letter-spacing: 0.05em` · color `#6b7280` · left-aligned for text columns, right-aligned for numeric columns.
- **Table Cell Content:** `body-md #1f2937` · numeric columns use `tabular-nums`.
- **Button Text:** `label-lg` · always sentence case ("New invoice", not "NEW INVOICE").
- **Form Labels:** `label-lg #374151` · placed directly above the input with `8px` gap. Required fields: add red asterisk (`*`) after label, color `#ef4444`.
- **Helper / Error Text:** `body-sm` · helper: `#6b7280` · error: `#991b1b` with `AlertCircle` 12px icon prefix.
- **Badge Text:** `label-md` · with wide letter-spacing.
- **Invoice / Serial Numbers:** `mono-label` with `tabular-nums`.

---

## 4. Spacing, Grid & Shape System

### 4.1 Spacing Tokens (8px base grid)

| Token | Value | Tailwind | Usage |
|:------|:------|:---------|:------|
| `xs` | 4px | `p-1 / gap-1` | Micro-gaps inside compact badges, icon-to-text |
| `sm` | 8px | `p-2 / gap-2` | Between form fields in same group, sidebar icon-to-label |
| `md` | 16px | `p-4 / gap-4` | Standard component internal padding (card body, form) |
| `lg` | 24px | `p-6 / gap-6` | Between card grid items, between page sections |
| `xl` | 32px | `p-8 / gap-8` | Desktop page content padding, major section separators |

- Desktop page padding: `32px` all sides.
- Mobile page padding: `16px` all sides.
- Card grid gap: `24px`.
- Max content width: `1280px` (excluding sidebar).

### 4.2 Layout Grid

- **Desktop (≥ 1024px):** 12-column grid. Dashboard widgets: 4 cols (3-up) or 6 cols (2-up). Full-width tables: 12 cols.
- **Tablet (768–1023px):** 8-column grid. 2-column widget grid.
- **Mobile (< 768px):** Single column. Full width. 16px horizontal margin.

### 4.3 Border Radius

| Token | Value | Tailwind | Applied To |
|:------|:------|:---------|:-----------|
| `radius-sm` | 4px | `rounded` | Buttons, text inputs, table cell chips |
| `radius-md` | 8px | `rounded-lg` | Cards, modals, panel containers |
| `radius-lg` | 12px | `rounded-xl` | Sidebar nav items, notification panels |
| `radius-2xl` | 16px | `rounded-2xl` | Mobile action sheets, bottom drawers |
| `radius-full` | 9999px | `rounded-full` | Status badges/pills, avatar circles, toggle tracks |

**Key rule:** Sidebar nav items use `radius-lg` (12px) — modern without being too round. Buttons use `radius-sm` (4px) — precise and professional.

---

## 5. Elevation & Shadow System

**Philosophy:** Use tonal layers (different background colors) to define hierarchy. Shadows are only for floating elements.

| Level | Element | Background | Border | Shadow |
|:------|:--------|:-----------|:-------|:-------|
| **0** | App shell / body | `#faf9fc` | none | none |
| **1** | Cards, tables, list panels | `#ffffff` | `1px solid #e5e7eb` | none |
| **2** | Sticky top bar | `#ffffff` | `1px solid #e5e7eb` (bottom only) | `0 1px 3px rgba(0,0,0,0.04)` |
| **3** | Dropdown menus | `#ffffff` | `1px solid #e5e7eb` | `0 4px 16px rgba(0,0,0,0.08)` |
| **4** | Modals / dialogs | `#ffffff` | `1px solid #e5e7eb` | `0 8px 32px rgba(0,0,0,0.12)` |
| **Sidebar** | Left nav | `#1e2a3b` | `1px solid rgba(255,255,255,0.06)` right | none |

---

## 6. Icon System

- **Library:** Lucide React (`lucide-react`) — already installed in `package.json`.
- **Sizes:** `16px` (`w-4 h-4`) inline/sidebar · `20px` (`w-5 h-5`) mobile tabs, empty states · `24px` feature illustrations only.
- **Stroke width:** Always `1.5` (never `2` — too heavy for corporate UI).
- **Color:** Inherits from parent text color. Only apply a separate color to semantic status icons.
- **Gap to label:** Icons before text → `8px` gap (`gap-2`). Trailing icons (chevrons) → `4px` gap (`gap-1`).

### Standard Icon Map (use these exact icons — do not substitute)

| Feature | Lucide Icon | Feature | Lucide Icon |
|:--------|:------------|:--------|:------------|
| Dashboard | `LayoutDashboard` | Approve | `CheckCircle` |
| Orders | `ShoppingCart` | Reject | `XCircle` |
| Invoices | `FileText` | Filter | `SlidersHorizontal` |
| New Invoice/Sale | `FilePlus` | Calendar | `Calendar` |
| Payments | `CreditCard` | Sort | `ArrowUpDown` |
| Customers | `Users` | Hamburger | `Menu` |
| Products | `Package` | Close | `X` |
| Godown/Warehouse | `Warehouse` | Search | `Search` |
| Purchase/Supplier | `Truck` | Notifications | `Bell` |
| Reports | `BarChart3` | Profile | `UserCircle` |
| Audit Logs | `ClipboardList` | Back | `ArrowLeft` |
| Settings | `Settings` | Chevron | `ChevronDown` / `ChevronRight` |
| Logout | `LogOut` | Trend Up/Down | `TrendingUp` / `TrendingDown` |

---

## 7. Component Library

### 7.1 Buttons

**Base specs (all variants):**
- Font: `label-lg` (Inter 14px Semi-Bold)
- Height: `40px` desktop · `48px` mobile
- Padding: `12px` horizontal, `0` vertical (height fixed)
- Border Radius: `4px` (`rounded`)
- Transition: `all 150ms ease`
- Active state: `scale(0.97)` transform
- Disabled state: `opacity-50 cursor-not-allowed` · no hover effects

| Variant | Background | Text | Border | Hover BG | Use For |
|:--------|:-----------|:-----|:-------|:---------|:--------|
| **Primary** | `#022448` | `#fff` | none | `#1e3a5f` | Main CTA: Approve, Save, Submit |
| **Secondary** | `#fff` | `#374151` | `1px #d1d5db` | `#f9fafb` | Cancel, Back, Filter |
| **Danger** | `#fee2e2` | `#991b1b` | `1px #fca5a5` | `#fecaca` | Reject, Delete, Deactivate |
| **Ghost** | transparent | `#6b7280` | none | `#f3f4f6` | Subtle table row actions |
| **Icon-Only** | transparent | — | `1px #e5e7eb` | `#f3f4f6` | Toolbar: search, filter toggle |

**Icon-Only Button dimensions:** `40×40px` desktop · `48×48px` mobile · `8px` border-radius.

**Loading state:** Disable button → replace text with `16px` spinner (`animate-spin`) + "Loading…" text · keep same background color.

### 7.2 Inputs & Form Controls

**Text Input:**
```
Height:       40px desktop / 48px mobile
Background:   #ffffff
Border:       1px solid #d1d5db
Radius:       4px (rounded)
Padding:      0 12px
Font:         body-md (Inter 14px), color #1f2937
Placeholder:  #9ca3af

Focus:        border 2px solid #1e3a5f · outline: none
Error:        border 1px solid #fca5a5 · background #fff8f8
Disabled:     background #f3f4f6 · color #9ca3af · cursor not-allowed
```

**Select Dropdown:** Same as Text Input + `ChevronDown` icon (16px, `#9ca3af`) at right 12px from edge. On open: `2px solid #1e3a5f` border.

**Textarea:** Same borders as Text Input · min-height `80px` · resize: vertical only.

**Checkbox:** `16×16px` · `4px` radius · Unchecked: `1.5px #d1d5db` border, white BG. Checked: BG `#022448`, border `#022448`, white 10px checkmark. Focus ring: `2px solid #adc8f5` offset 2px.

**Toggle Switch:** Track `40×22px` radius-full. OFF: `#d1d5db`. ON: `#022448`. Thumb: white circle `18px`, 2px from edge. Transition `150ms ease`.

**Form Label:** `label-lg (14px 600) #374151` · `margin-bottom: 8px` · Required: red asterisk `*` after text, color `#ef4444`.

**Helper Text:** `body-sm #6b7280 mt-1`. **Error Text:** `body-sm #991b1b mt-1` · prefix `AlertCircle` 12px same color.

**Form Layout:**
- Same logical group fields: `gap-4` (16px) between.
- Between distinct sections: `gap-8` (32px) with an `<hr>` `border-color #e5e7eb` or `headline-sm` section label.
- Desktop: `grid grid-cols-2 gap-4`. Mobile: single column.

### 7.3 Badges & Status Pills

Structure: `inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold`

| Status | Background | Text Color | Dot Color (optional) |
|:-------|:-----------|:-----------|:---------------------|
| `APPROVED` / `VERIFIED` / `Active` | `#d1fae5` | `#065f46` | `#10b981` |
| `PENDING_APPROVAL` / `PENDING_VERIFICATION` | `#fef3c7` | `#92400e` | `#f59e0b` |
| `REJECTED` / `Inactive` | `#fee2e2` | `#991b1b` | `#ef4444` |
| `DRAFT_LOCAL` | `#f3f4f6` | `#374151` | `#9ca3af` |
| `RETURNED` | `#dbeafe` | `#1e40af` | `#3b82f6` |

Optional dot: `6×6px` filled `rounded-full` in the matching dot color, placed before text with `4px` gap. Use in table rows where space allows.

### 7.4 Cards & Containers

**Standard Card:**
- Background: `#ffffff` · Border: `1px solid #e5e7eb` · Radius: `8px` (`rounded-lg`)
- Padding: `24px` (desktop) · `16px` (mobile) · Shadow: none (Level 1)

**Card Header (optional):** `border-bottom: 1px #e5e7eb · pb-4 mb-4` · Title: `headline-sm #111827` · Subtitle: `body-sm #6b7280`.

**Card Footer (optional):** `border-top: 1px #e5e7eb · pt-4 mt-4`.

**Dashboard Widget Grid:** Desktop `grid-cols-3 gap-6` · Tablet `grid-cols-2 gap-4` · Mobile `grid-cols-1 gap-4`.

### 7.5 Data Tables

**Table Wrapper:** BG `#ffffff` · Border `1px solid #e5e7eb` · Radius `8px` · `overflow-hidden` (clips rounded corners on the table element).

**Table Header (`<thead>`):**
- BG: `#f9fafb` · Border-bottom: `1px solid #e5e7eb`
- Cell padding: `py-3 px-4`
- Font: `label-md` (12px, 600, UPPERCASE, letter-spacing 0.05em) · Color: `#6b7280`

**Table Body Row (`<tr>`):**
- Default BG: `#ffffff` · Hover BG: `#f1f5f9`
- Row divider: `border-bottom: 1px solid #f3f4f6`
- Row height: `48px` desktop · `56px` mobile
- Clickable rows: `cursor-pointer` · Transition: `background 100ms ease`

**Table Cell (`<td>`):** Padding `py-3 px-4` · Font `body-md #1f2937` · Vertical-align: middle.

**Column Alignment Rules:**
- Names, text columns → left-aligned
- Invoice/Order IDs → left-aligned, `mono-label` font
- Dates, timestamps → left-aligned, `mono-label #6b7280`
- Amounts, quantities → **right-aligned**, `tabular-nums`
- Status badges → center or right-aligned
- Action buttons → right-aligned, Ghost style, revealed on row hover (desktop), always visible (mobile)

**Table Pagination:** Placed below table in card footer · Left: "Showing X–Y of Z results" (`body-sm #6b7280`) · Right: Prev/Next buttons (Secondary style, height `32px`) · Page size options: 10, 20, 50.

**Empty Table State:** See Section 7.13.

### 7.6 Sidebar (Desktop)

**Outer Container:**
```
Width:      220px (fixed, not collapsible on desktop)
Height:     100vh
Background: #1e2a3b
Border:     1px solid rgba(255,255,255,0.06) — right side only
Position:   fixed, left: 0, top: 0
Layout:     flex column, justify-between
Z-index:    30
```

**Logo / Brand Area (top):**
```
Padding:        20px all sides
Border-bottom:  1px solid rgba(255,255,255,0.08)
Margin-bottom:  8px
Logo icon:      40×40px, radius 10px, gradient background #022448 → #1e3a5f
App name:       headline-sm (18px 600), color #ffffff
```

**Navigation Item — Default:**
```
Height:     40px
Padding:    0 12px (px-3)
Radius:     12px (rounded-xl)
Font:       Inter 14px 500
Color:      rgba(255,255,255,0.65)
Icon color: rgba(255,255,255,0.5)
Gap:        12px (gap-3) between icon and label
Transition: all 150ms ease
```

**Navigation Item — Hover:**
```
Background: rgba(255,255,255,0.06)
Color:      rgba(255,255,255,0.9)
Icon color: rgba(255,255,255,0.8)
```

**Navigation Item — Active:**
```
Background:   rgba(173,200,245,0.12)
Color:        #adc8f5
Font weight:  600
Icon color:   #adc8f5
Left border:  3px solid #adc8f5
Radius:       0 12px 12px 0  (no left radius where border is)
```

**Section Label (group heading):**
```
Font:    label-md (12px 600 UPPERCASE)
Color:   rgba(255,255,255,0.35)
Padding: 16px 12px 6px 12px
```

**Godown Mini Widget** (Admin and Manager sidebar, between nav items and logout):
```
Background:  rgba(255,255,255,0.04)
Border:      1px solid rgba(255,255,255,0.08)
Radius:      12px
Padding:     16px
Margin:      8px horizontal
Label:       label-md UPPERCASE, rgba(255,255,255,0.4)
Bars:        4px height, BG rgba(255,255,255,0.1), fill #adc8f5
Bar labels:  body-sm, rgba(255,255,255,0.6)
```

**Logout Button (bottom):**
```
Separator:    border-top 1px rgba(255,255,255,0.08), padding-top 16px, margin 0 20px 20px
Style:        Same as nav item default
Hover:        BG rgba(239,68,68,0.12), text color #fca5a5
```

### 7.7 Top Header / Navbar

**Container:**
```
Height:          64px
Background:      rgba(255,255,255,0.85) + backdrop-filter: blur(12px)
Border-bottom:   1px solid #e5e7eb
Position:        sticky, top: 0, z-index: 40
Padding:         0 24px (px-6)
Layout:          flex, items-center, justify-between
```

**Left Section — Breadcrumb:**
- Format: `Section › Page Name`
- Separator: `ChevronRight` 14px, color `#d1d5db`
- Inactive: `body-md #374151` · Active (current): `body-md 600 #111827`

**Center Section — Search Bar (desktop only):**
```
Max-width:    320px
Height:       36px
Background:   #f3f4f6
Border:       1px solid transparent
Radius:       8px
Padding-left: 36px (for icon inside)
Search icon:  16px #9ca3af, absolute left 10px
Placeholder:  "Search orders, customers…" color #9ca3af
Focus:        background #ffffff, border 1px #d1d5db
Font:         body-md (Inter 14px)
```

**Right Section:**
1. **Notification Bell** — icon-only button · notification count badge: `18px` circle, BG `#ef4444`, white `10px` text, `absolute -top-1 -right-1`
2. **Role Badge** — `label-md` UPPERCASE pill:
   - ADMIN: BG `#dbeafe` · text `#1e40af` · border `#93c5fd`
   - MANAGER: BG `#fef3c7` · text `#92400e` · border `#fcd34d`
   - SALESMAN: BG `#d1fae5` · text `#065f46` · border `#6ee7b7`
3. **Profile Avatar** — `32px` circle · initials if no image · BG gradient `#e5e7eb→#d1d5db` · border `1.5px #e5e7eb` · dropdown on click

**Mobile Header (< 768px):** Left: `Menu` hamburger · Center: App logo/name · Right: Bell + Avatar. Search collapses to search icon button; click opens full-width overlay input.

### 7.8 Modals & Dialogs

**Backdrop:** `rgba(0,0,0,0.4) + backdrop-blur-sm` · `fixed inset-0 z-50`

**Container:**
```
Background:    #ffffff
Radius:        12px (rounded-xl)
Border:        1px solid #e5e7eb
Shadow:        0 8px 32px rgba(0,0,0,0.12)
Max-width:     520px (small) / 720px (large)
Mobile width:  calc(100% - 32px)
Animation:     scale(0.95) opacity-0 → scale(1) opacity-1, 200ms ease-out
```

**Modal Header:** Padding `p-5 px-6` · Border-bottom `1px #e5e7eb` · Title `headline-sm #111827` · Close `X` ghost button (absolute top-right).

**Modal Body:** Padding `p-6` · Max-height `60vh` · `overflow-y-auto`.

**Modal Footer:** Padding `py-4 px-6` · Border-top `1px #e5e7eb` · Buttons right-aligned: Secondary (Cancel) then Primary (Confirm) · `gap-2`.

### 7.9 Dropdowns & Menus

**Panel:**
```
Background:  #ffffff
Border:      1px solid #e5e7eb
Radius:      10px (rounded-xl)
Shadow:      0 4px 16px rgba(0,0,0,0.08)
Min-width:   180px
Padding:     py-1.5
Z-index:     50
Animation:   opacity-0 + translateY(-6px) → opacity-1 + translateY(0), 150ms ease-out
```

**Item:** Height `36px` · Padding `px-4` · Font `body-md #374151` · Hover: BG `#f3f4f6`, text `#111827` · Radius `6px` (applied with `mx-1`).

**Divider:** `1px solid #e5e7eb my-1`.

**Section Label:** `label-md 12px UPPERCASE #9ca3af` · Padding `8px 16px 4px`.

**Profile Dropdown items (in order):** User name + role badge → divider → "My Profile" → "Settings" (Admin only) → divider → "Logout" (hover: text `#991b1b`).

### 7.10 Toast Notifications

```
Position:     fixed bottom-6 left-1/2 -translate-x-1/2 z-[999]
Background:   #111827
Text:         #f9fafb
Border:       1px solid #374151
Radius:       10px (rounded-xl)
Padding:      py-3 px-5
Min-width:    280px / Max-width: 480px
Font:         body-md Inter 14px
Shadow:       0 8px 24px rgba(0,0,0,0.2)
Enter:        translateY(16px) opacity-0 → translateY(0) opacity-1, 300ms ease-out
Dismiss:      Success/info: 3 seconds · Error: 5 seconds · Action: manual
```

| Variant | Icon | Icon Color |
|:--------|:-----|:-----------|
| Success | `CheckCircle` 16px | `#10b981` |
| Error | `XCircle` 16px | `#ef4444` |
| Warning | `AlertTriangle` 16px | `#f59e0b` |
| Info | `Info` 16px | `#3b82f6` |

### 7.11 Loading & Skeleton States

**Inline Spinner:** `16px` in buttons · `24px` page-level · Color: `currentColor` · Animation: `spin 0.8s linear infinite`.

**Skeleton Loader:**
```css
background: linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%);
background-size: 200% 100%;
animation: shimmer 1.5s infinite linear;
border-radius: match the replaced element
```

**Page Transition Bar:** `3px` tall progress bar at top of page, `primary` color (`#022448`), animated horizontally left-to-right on route change. Disappears on load complete.

### 7.12 KPI / Stats Cards

Structure and layout:
```
[LABEL — label-md UPPERCASE #6b7280]          [Icon 20px #9ca3af — right]
[VALUE — display-lg (32px 700) #111827 tabular-nums                     ]
[TrendingUp/Down icon 14px]  [% text body-sm 600]  [context body-sm #9ca3af]
```
- Card wrapper: Standard Card (Level 1, no shadow, `24px` padding).
- Positive trend: `TrendingUp` + text `#065f46`. Negative trend: `TrendingDown` + text `#991b1b`.
- Trend context: "vs yesterday" or "vs last week" in `body-sm #9ca3af`.

### 7.13 Empty States

Displayed when a list, table, or section has no data.

```
Layout:   flex column items-center justify-center gap-3 py-12
Icon:     48×48px, color #d1d5db
Title:    headline-sm #374151
Desc:     body-md #9ca3af, max-width 300px, text-center
CTA:      Primary button (optional — only if user can create the missing resource)
```

### 7.14 Page Headers

Every main content page starts with a consistent header block below the sticky top bar.

```
Layout:        flex justify-between items-start
Padding-bottom: 24px (pb-6)
Border-bottom: 1px solid #e5e7eb
Margin-bottom: 24px (mb-6)

Left:   Title   — headline-md (Hanken Grotesk 24px 700) #111827
        Subtitle — body-sm (Inter 13px) #6b7280, margin-top 4px

Right:  Primary CTA button + optional Secondary button, gap-2
        (e.g. "New Invoice", "Add Product", "Create User")
```

---

## 8. Page Layout Architecture

### 8.1 Desktop Shell (≥ 1024px)

```
┌─────────────────────────────────────────────────────────────────────┐
│  SIDEBAR (220px, fixed, full height, bg: #1e2a3b)                   │
│  ┌──────────┐ ┌────────────────────────────────────────────────┐    │
│  │ Logo     │ │  TOP HEADER BAR (64px, sticky, bg: white)      │    │
│  │ ──────── │ │  [Breadcrumb]      [Search]      [Bell][Av]    │    │
│  │ Nav      │ ├────────────────────────────────────────────────┤    │
│  │ Items    │ │  MAIN CONTENT AREA (scrollable, bg: #faf9fc)   │    │
│  │          │ │  ┌──────────────────────────────────────────┐  │    │
│  │          │ │  │ Page Header (Title + Subtitle + CTA btn) │  │    │
│  │          │ │  ├──────────────────────────────────────────┤  │    │
│  │          │ │  │ KPI Cards Grid (3-col)                   │  │    │
│  │ ──────── │ │  ├──────────────────────────────────────────┤  │    │
│  │ Godown   │ │  │ Data Table / Main Content                │  │    │
│  │ Widget   │ │  └──────────────────────────────────────────┘  │    │
│  │ ──────── │ │                                                 │    │
│  │ Logout   │ │                                                 │    │
│  └──────────┘ └────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
```

- Sidebar: `position: fixed` — does not scroll with content.
- Top Header: `position: sticky, top: 0` — stays visible as content scrolls.
- Main Content: `overflow-y: auto` — independent scroll. Padding: `32px`.

### 8.2 Mobile Shell (< 768px)

```
┌─────────────────────────────────────────────────────┐
│ TOP HEADER (64px, sticky)                           │
│ [☰ Hamburger]   [SDMS Logo]   [Bell] [Avatar]       │
├─────────────────────────────────────────────────────┤
│ MAIN CONTENT AREA (scrollable, bg: #faf9fc)         │
│  Page Header                                        │
│  KPI Cards (1-col stack)                            │
│  Data (condensed or horizontal scroll)              │
├─────────────────────────────────────────────────────┤
│ BOTTOM TAB BAR (56px, fixed — Salesman role only)   │
│ [Home] [Customers] [🛒 FAB] [My Orders] [Payments]  │
└─────────────────────────────────────────────────────┘
```

**Slide-in Drawer (hamburger trigger):**
- Width: `280px` · Slides from left: `translateX(-100%) → translateX(0)` · `250ms ease-out`
- Overlay: `rgba(0,0,0,0.4)` fades in simultaneously
- Close triggers: overlay click · Escape key · any nav link tap

**Bottom Tab Bar (Salesman & Chairman only):**
```
Height:           56px + env(safe-area-inset-bottom) for iOS
Background:       #ffffff
Border-top:       1px solid #e5e7eb
Position:         fixed, bottom: 0
Active tab:       #022448, icon filled
Inactive tab:     #9ca3af
Label font:       10px bold below icon
Icon size:        20px
FAB (center):     -8px translateY, 48px circle, BG #022448, white Plus icon, badge for cart count
```

### 8.3 Public / Unauthenticated Shell

```
┌──────────────────────────────────────────────────────────────┐
│ PUBLIC NAVBAR (64px fixed, bg: #ffffff)                      │
│ [SDMS Logo + Name]    [Home] [About]          [Sign In →]    │
├──────────────────────────────────────────────────────────────┤
│ PAGE CONTENT (full width, no sidebar)                        │
│ Login page: centered card, max-width 400px                   │
│ Home/About: full-width layout                                │
└──────────────────────────────────────────────────────────────┘
```

**Login Card:**
```
Width:    400px max (full width on mobile with 16px margin)
BG:       #ffffff
Border:   1px solid #e5e7eb
Radius:   12px
Padding:  40px
Shadow:   0 4px 16px rgba(0,0,0,0.06)
```
No "Sign Up" link — accounts are created by Admin only.

---

## 9. Animation & Transition Rules

| Element | Property Animated | Duration | Easing |
|:--------|:-----------------|:---------|:-------|
| Button hover / active | background, transform | 150ms | ease |
| Sidebar nav item | background, color | 150ms | ease |
| Dropdown open | opacity, translateY | 150ms | ease-out |
| Modal open | opacity, scale | 200ms | ease-out |
| Drawer slide-in | translateX | 250ms | ease-out |
| Toast enter | opacity, translateY | 300ms | ease-out |
| Page transition bar | width | ongoing | linear |
| Skeleton shimmer | background-position | 1500ms | linear infinite |
| Spinner rotate | rotate | 800ms | linear infinite |

**Rules:**
- Never use animations longer than `300ms` for interactive elements (feels laggy).
- Only use: `ease`, `ease-in`, `ease-out`, `ease-in-out`, `linear`. Never `bounce` or elastic easing on business UI.
- Always respect `prefers-reduced-motion` — disable all transitions and animations when this media query is active.

---

## 10. Responsive Breakpoints

| Name | Width | Key Behavior Change |
|:-----|:------|:--------------------|
| `sm` | 640px | Minor layout adjustments only |
| `md` | 768px | Sidebar hides → hamburger drawer + bottom tabs appear |
| `lg` | 1024px | Sidebar becomes fixed. Hamburger hidden. Bottom tabs hidden. |
| `xl` | 1280px | Content area hits max-width (`1280px`), centers in viewport |

**Critical rules per breakpoint:**
- **< 768px:** Sidebar hidden · top bar hamburger visible · bottom tab bar visible (Salesman/Chairman) · 1-col layout · 16px page margin · tables scroll horizontally or secondary columns hidden
- **768–1023px:** Sidebar hidden · top bar hamburger visible · no bottom tab bar · 2-col card grids allowed
- **≥ 1024px:** Sidebar fixed 220px · hamburger hidden · bottom tab bar hidden · full 3-col card grids · 32px page padding

---

## 11. Do's and Don'ts

### ✅ DO
- Use only the color tokens defined in Section 2 for every color value.
- Use `Hanken Grotesk` for all headings and `Inter` for everything else.
- Use `tabular-nums` on all monetary amounts and quantity columns.
- Use the exact Lucide icon from the standard map in Section 6.
- Show loading, empty, and error states for every data fetch.
- Keep sidebar navigation labels 1–3 words maximum.
- Use sentence case on all button labels ("New invoice", not "NEW INVOICE").
- Always add the Role Badge in the header so users always know their role.
- Always place Logout at the very bottom of every sidebar and drawer.

### ❌ DON'T
- Don't use any color not defined in Section 2.
- Don't use a font size smaller than `12px` anywhere in the interface.
- Don't use more than 2 font families in the entire application.
- Don't add `box-shadow` to Level 1 cards — they use border only.
- Don't create a new component if one defined in Section 7 already covers the use case.
- Don't show skeleton loaders for operations that take under `200ms`.
- Don't navigate between pages without triggering the page-level loading bar.
- Don't use `cursor: pointer` on non-interactive elements.
- Don't use `rgba()` color values except for the specific overlay and sidebar active-item cases.
- Don't use browser `alert()` or `confirm()` — always use toast notifications and modal dialogs instead.

---

*Last updated: June 2026*
*This file is the visual source of truth for SDMS. Any proposed change must be discussed before implementation.*
