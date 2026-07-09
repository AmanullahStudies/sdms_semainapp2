# RBAC.md — Role-Based Access Control Reference
## SDMS — Sales & Distribution Management System

> **READ THIS BEFORE WRITING ANY API ROUTE OR PAGE.**
> This document defines the complete access control system. Every developer must follow this exactly.

---

## ⚠️ Architecture Note (Read First)

The RBAC system is split into **two files**. This is intentional and must not be merged:

| File | Purpose | Used In |
|------|---------|---------|
| `src/core/lib/rbac.ts` | Server-only — JWT sign/verify, API middleware | API routes only (`pages/api/`) |
| `src/core/lib/auth.tsx` | Client-only — React context, hooks, HOC | Pages and components only |

**Why?** `jsonwebtoken` uses Node.js crypto and cannot run in the browser. Mixing server and client code in one file breaks the build.

### Import Rules

```typescript
// In API routes (pages/api/**):
import { requireAuth, requireRole, signToken, sendSuccess, sendError } from "@/core/lib/rbac";

// In pages and components:
import { useAuth, AuthProvider, withRoleGuard, RoleGate, getAuthHeader } from "@/core/lib/auth";
```

**Never import from `rbac.ts` in a page or component. Never import from `auth.tsx` in an API route.**

---

## Table of Contents

1. [Overview](#1-overview)
2. [Roles Defined](#2-roles-defined)
3. [Permission Matrix](#3-permission-matrix)
4. [How To Use RBAC In API Routes](#4-how-to-use-rbac-in-api-routes)
5. [How To Use RBAC In Frontend Pages](#5-how-to-use-rbac-in-frontend-pages)
6. [JWT Token Specification](#6-jwt-token-specification)
7. [Middleware Reference](#7-middleware-reference)
8. [RoleGate Component Reference](#8-rolegate-component-reference)
9. [Auth API Reference](#9-auth-api-reference)
10. [Error Codes Reference](#10-error-codes-reference)
11. [Complete Example: Protected API Route](#11-complete-example-protected-api-route)
12. [Complete Example: Protected Page](#12-complete-example-protected-page)
13. [Security Rules (Never Break These)](#13-security-rules-never-break-these)
14. [DB & Environment Setup](#14-db--environment-setup)

---

## 1. Overview

SDMS uses **JWT-based Role-Based Access Control (RBAC)**. Here is how it works:

1. User logs in → server validates credentials → server returns a signed JWT token.
2. Client stores the token in `localStorage` under key `sdms_token`.
3. Every API request includes the token in the `Authorization: Bearer <token>` header.
4. Every protected API route runs `requireAuth` middleware first, then `requireRole(...)` if needed.
5. Every protected frontend page uses `withRoleGuard()` HOC which reads the auth context and redirects if unauthorized.

The roles are baked into the JWT. No separate role lookup is needed per request.

After login, the user is always redirected to `/` — the home page reads the role from context and shows the appropriate dashboard links.

---

## 2. Roles Defined

| Role | Description | Built for MVP? |
|------|-------------|----------------|
| `ADMIN` | Full system control. Manages users, products, customers, reports, audit logs. | ✅ Yes |
| `MANAGER` | Approves/rejects orders and payments. Views stock and reports. | ✅ Yes |
| `SALESMAN` | Creates draft orders in the field. Logs payments. Reads customer/product data. | ✅ Yes |
| `WAREHOUSE` | Views picking lists. Updates stock readiness. | ❌ Future |
| `DELIVERY` | Updates delivery status. | ❌ Future |

**Rule:** Only build `ADMIN`, `MANAGER`, and `SALESMAN` for MVP. The other roles exist in the schema but have no routes or UI yet.

---

## 3. Permission Matrix

### 3.1 API Route Permissions

| Route | ADMIN | MANAGER | SALESMAN |
|-------|-------|---------|----------|
| `POST /api/v1/auth/login` | ✅ | ✅ | ✅ |
| `GET /api/v1/auth/me` | ✅ | ✅ | ✅ |
| `GET /api/admin/users` | ✅ | ❌ | ❌ |
| `POST /api/admin/users` | ✅ | ❌ | ❌ |
| `PATCH /api/admin/users/:id` | ✅ | ❌ | ❌ |
| `GET /api/products` | ✅ | ✅ | ✅ |
| `POST /api/products` | ✅ | ✅ | ❌ |
| `PATCH /api/products/:id` | ✅ | ✅ | ❌ |
| `DELETE /api/products/:id` | ✅ | ✅ | ❌ |
| `GET /api/customers` | ✅ | ✅ | ✅ |
| `POST /api/customers` | ✅ | ✅ | ❌ |
| `PATCH /api/customers/:id` | ✅ | ✅ | ❌ |
| `POST /api/orders` | ✅ | ✅ | ✅ |
| `GET /api/orders` | ✅ | ✅ | ✅ (own only) |
| `PATCH /api/orders/:id/approve` | ✅ | ✅ | ❌ |
| `PATCH /api/orders/:id/reject` | ✅ | ✅ | ❌ |
| `GET /api/invoices` | ✅ | ✅ | ❌ |
| `POST /api/payments` | ✅ | ✅ | ✅ |
| `GET /api/payments` | ✅ | ✅ | ✅ (own only) |
| `PATCH /api/payments/:id/verify` | ✅ | ✅ | ❌ |
| `GET /api/reports/*` | ✅ | ✅ | ❌ |

### 3.2 Frontend Page Permissions

| Page | ADMIN | MANAGER | SALESMAN |
|------|-------|---------|----------|
| `/login` | ✅ | ✅ | ✅ |
| `/` (home) | ✅ | ✅ | ✅ |
| `/admin/users` | ✅ | ❌ | ❌ |
| `/admin/customers` | ✅ | ❌ | ❌ |
| `/admin/products` | ✅ | ❌ | ❌ |
| `/manager/orders` | ✅ | ✅ | ❌ |
| `/manager/payments` | ✅ | ✅ | ❌ |
| `/manager/invoices` | ✅ | ✅ | ❌ |
| `/manager/reports/*` | ✅ | ✅ | ❌ |
| `/salesman/orders` | ✅ | ✅ | ✅ |
| `/salesman/orders/new` | ✅ | ✅ | ✅ |
| `/salesman/customers` | ✅ | ✅ | ✅ |
| `/salesman/payments/new` | ✅ | ✅ | ✅ |

---

## 4. How To Use RBAC In API Routes

### Step 1 — Import from `rbac.ts` (not auth.tsx)

```typescript
import { requireAuth, requireRole, sendSuccess, sendError } from "@/core/lib/rbac";
import type { AuthenticatedRequest } from "@/core/lib/rbac";
```

### Step 2 — Wrap your handler

```typescript
// apps/web/src/pages/api/orders/index.ts
import type { NextApiResponse } from "next";
import { requireAuth, requireRole, sendSuccess, sendError } from "@/core/lib/rbac";
import type { AuthenticatedRequest } from "@/core/lib/rbac";
import { prisma } from "@/lib/prisma";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  try {
    // req.user is injected by requireAuth — always safe to use
    const { userId, role } = req.user!;
    // your logic here
    return sendSuccess(res, { userId, role });
  } catch (err: any) {
    console.error("[route-name]", err);
    return sendError(res, 500, "SERVER_ERROR", "Something went wrong.");
  }
}

// All logged-in roles
export default requireAuth(handler);

// Admin only
export default requireAuth(requireRole("ADMIN")(handler));

// Admin or Manager
export default requireAuth(requireRole("ADMIN", "MANAGER")(handler));
```

### Step 3 — Always wrap in try/catch

Every handler must have a try/catch. Without it, any uncaught error returns an HTML error page instead of JSON, breaking the frontend.

### Step 4 — Ownership checks for SALESMAN

```typescript
async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  const { userId, role } = req.user!;
  // SALESMAN only sees their own records
  const where = role === "SALESMAN" ? { salesmanId: userId } : {};
  const orders = await prisma.order.findMany({ where });
  return sendSuccess(res, orders);
}
```

---

## 5. How To Use RBAC In Frontend Pages

### Import from `auth.tsx` (not rbac.ts)

```typescript
import { useAuth, withRoleGuard, RoleGate, getAuthHeader } from "@/core/lib/auth";
```

### Option A — Page-level guard (recommended)

```typescript
// apps/web/src/pages/admin/users/index.tsx
import { withRoleGuard } from "@/core/lib/auth";

function AdminUsersPage() {
  return <div>Admin Users</div>;
}

export default withRoleGuard(AdminUsersPage, ["ADMIN"]);
```

### Option B — Inline RoleGate

```tsx
import { RoleGate } from "@/core/lib/auth";

<RoleGate allowedRoles={["ADMIN", "MANAGER"]}>
  <ApproveButton />
</RoleGate>
```

### Option C — useAuth hook

```typescript
import { useAuth } from "@/core/lib/auth";

const { user, token, isLoading, login, logout } = useAuth();
```

### Making authenticated API calls

```typescript
import { getAuthHeader } from "@/core/lib/auth";

const res = await fetch("/api/orders", {
  headers: { "Content-Type": "application/json", ...getAuthHeader() },
});
```

---

## 6. JWT Token Specification

### Payload Shape

```typescript
interface JWTPayload {
  userId: string;   // User.id (cuid)
  role: Role;       // "ADMIN" | "MANAGER" | "SALESMAN" | "WAREHOUSE" | "DELIVERY"
  email: string;    // User.email
  iat: number;      // issued at (auto-set)
  exp: number;      // expiry (auto-set)
}
```

### Token Settings

| Setting | Value |
|---------|-------|
| Algorithm | `HS256` |
| Expiry | `7d` |
| Secret | `process.env.JWT_SECRET` in `.env.local` |
| Storage | `localStorage` key: `sdms_token` |

**Important:** The client decodes the JWT using `atob()` (no secret needed) just to read the payload for UI purposes. Actual verification always happens server-side in `requireAuth`.

---

## 7. Middleware Reference (`src/core/lib/rbac.ts`)

### `requireAuth(handler)`

Validates JWT from `Authorization: Bearer <token>` header. Injects `req.user`. Returns 401/403 on failure.

### `requireRole(...roles)`

Must run after `requireAuth`. Checks `req.user.role` against allowed list. Returns 403 if not allowed.

### `signToken(payload)`

Signs a JWT. Use only in login handler.

### `verifyToken(token)`

Verifies and decodes a JWT server-side. Returns `null` if invalid/expired.

### `sendSuccess(res, data, status?)`

```typescript
return sendSuccess(res, { id: user.id }); // 200
return sendSuccess(res, newUser, 201);    // 201
```

### `sendError(res, status, code, message)`

```typescript
return sendError(res, 404, "NOT_FOUND", "User not found.");
return sendError(res, 403, "FORBIDDEN", "Access denied.");
```

---

## 8. RoleGate Component Reference (`src/core/lib/auth.tsx`)

```tsx
// Hide if not allowed (renders nothing)
<RoleGate allowedRoles={["ADMIN"]}>
  <DeleteButton />
</RoleGate>

// Show fallback if not allowed
<RoleGate allowedRoles={["MANAGER", "ADMIN"]} fallback={<p>No access.</p>}>
  <ApproveButton />
</RoleGate>
```

---

## 9. Auth API Reference

### POST `/api/v1/auth/login`

**Body:** `{ email, password }`

**Success:**
```json
{ "success": true, "data": { "token": "eyJ...", "user": { "id", "name", "email", "role" } } }
```

### POST `/api/v1/auth/logout`

**Headers:** `Authorization: Bearer <token>`

JWT is stateless — this only logs the action. Client must delete `sdms_token` from localStorage.

### GET `/api/v1/auth/me`

**Headers:** `Authorization: Bearer <token>`

Returns full user profile from DB.

---

## 10. Error Codes Reference

| Code | HTTP | When |
|------|------|------|
| `UNAUTHORIZED` | 401 | No/bad/missing token, wrong credentials |
| `TOKEN_EXPIRED` | 401 | JWT expired |
| `FORBIDDEN` | 403 | Wrong role, deactivated account |
| `NOT_FOUND` | 404 | Resource doesn't exist |
| `VALIDATION_ERROR` | 422 | Bad input |
| `CONFLICT` | 409 | Duplicate (e.g. email exists) |
| `INSUFFICIENT_STOCK` | 409 | Not enough stock |
| `SERVER_ERROR` | 500 | Uncaught exception |

---

## 11. Complete Example: Protected API Route

```typescript
// apps/web/src/pages/api/admin/users/index.ts
import type { NextApiResponse } from "next";
import { requireAuth, requireRole, sendSuccess, sendError } from "@/core/lib/rbac";
import type { AuthenticatedRequest } from "@/core/lib/rbac";
import { prisma } from "@/lib/prisma";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  try {
    if (req.method === "GET") {
      const users = await prisma.user.findMany({
        select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
      });
      return sendSuccess(res, users);
    }
    return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
  } catch (err: any) {
    console.error("[admin/users]", err);
    return sendError(res, 500, "SERVER_ERROR", "Something went wrong.");
  }
}

export default requireAuth(requireRole("ADMIN")(handler));
```

---

## 12. Complete Example: Protected Page

```typescript
// apps/web/src/pages/manager/orders/index.tsx
import { withRoleGuard, useAuth, getAuthHeader } from "@/core/lib/auth";
import { useEffect, useState } from "react";

function ManagerOrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetch("/api/orders", { headers: getAuthHeader() })
      .then(r => r.json())
      .then(d => setOrders(d.data));
  }, []);

  return (
    <div>
      <h1>Orders — {user?.role}</h1>
      {/* render orders */}
    </div>
  );
}

export default withRoleGuard(ManagerOrdersPage, ["ADMIN", "MANAGER"]);
```

---

## 13. Security Rules (Never Break These)

1. **Never skip `requireAuth`.** Every route touching the DB must have it.
2. **Never trust `req.body.userId` or `req.body.role`.** Always use `req.user` from middleware.
3. **Never return `passwordHash`** in any response. Always explicitly select fields.
4. **Never hardcode `JWT_SECRET`.** Must come from `process.env.JWT_SECRET`.
5. **Always ownership-check for SALESMAN.** Filter by `salesmanId = req.user.userId`.
6. **Always include ADMIN** when writing `requireRole` alongside any other role.
7. **Always wrap handlers in try/catch.** Uncaught errors return HTML, not JSON.
8. **Log all sensitive actions** in `AuditLog` — approvals, rejections, logins, user creation.

---

## 14. DB & Environment Setup

### Required `.env.local` (in `apps/web/`)

```dotenv
DATABASE_URL="postgresql://..."
JWT_SECRET="your-secret-here"
NEXT_PUBLIC_API_URL="http://localhost:3000"
```

### DB is on Neon (serverless Postgres)

- The DB may sleep after inactivity — first request after sleep is slow (~2s).
- If the DB is unreachable, API routes will crash and return HTML instead of JSON.
- During development without DB access, mock login is available in `/api/v1/auth/login` — swap the mock users object for real Prisma calls once DB is live.

### Running migrations

```bash
cd apps/web
npx prisma migrate deploy --schema=../../packages/db/prisma/schema.prisma
```

### Prisma client is used directly in the web app

```typescript
// apps/web/src/lib/prisma.ts — singleton pattern for dev hot reload
import { PrismaClient } from "@prisma/client";
const globalForPrisma = global as unknown as { prisma: PrismaClient };
export const prisma = globalForPrisma.prisma || new PrismaClient({ log: ["error"] });
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

The `packages/db` package is **not used** by the web app directly.

---

*Last updated after initial RBAC refactor. Raise changes in the group chat before editing.*
