// ─────────────────────────────────────────────────────────────────
// GET  /api/v1/customers  — list all customers
// POST /api/v1/customers  — create a customer
//
// Access: ADMIN & MANAGER (write), SALESMAN (read)
// Author: Ahsan (M3 — Product & Inventory Module)
// ─────────────────────────────────────────────────────────────────

import type { NextApiResponse } from "next";
import {
  requireAuth,
  sendSuccess,
  sendError,
  type AuthenticatedRequest,
} from "@/core/lib/rbac";
import { prisma } from "@/lib/prisma";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  // ── GET — List customers ───────────────────────────────────────
  if (req.method === "GET") {
    try {
      const customers = await prisma.customer.findMany({
        where: { isActive: true },
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          phone: true,
          address: true,
          area: true,
          creditLimit: true,
          isActive: true,
          createdAt: true,
        },
      });
      return sendSuccess(res, customers.map((c) => ({ ...c, creditLimit: Number(c.creditLimit) })));
    } catch (err: unknown) {
      console.error("[GET /api/v1/customers]", err);
      return sendError(res, 500, "SERVER_ERROR", "Failed to fetch customers.");
    }
  }

  // ── POST — Create customer (ADMIN/MANAGER only) ────────────────
  if (req.method === "POST") {
    if (!["ADMIN", "MANAGER"].includes(req.user!.role)) {
      return sendError(res, 403, "FORBIDDEN", "Only ADMIN or MANAGER can create customers.");
    }

    try {
      const { name, phone, address, area, creditLimit } = req.body;

      if (!name || typeof name !== "string" || name.trim() === "") {
        return sendError(res, 422, "VALIDATION_ERROR", "Customer name is required.");
      }
      if (!phone || typeof phone !== "string" || phone.trim() === "") {
        return sendError(res, 422, "VALIDATION_ERROR", "Phone number is required.");
      }

      // Check phone uniqueness
      const existing = await prisma.customer.findUnique({ where: { phone: phone.trim() } });
      if (existing) {
        return sendError(res, 409, "CONFLICT", "A customer with this phone number already exists.");
      }

      const customer = await prisma.$transaction(async (tx) => {
        const c = await tx.customer.create({
          data: {
            name: name.trim(),
            phone: phone.trim(),
            address: address?.trim() || null,
            area: area?.trim() || null,
            creditLimit: creditLimit ?? 0,
          },
        });

        // await tx.auditLog.create({
        //   data: {
        //     userId: req.user!.userId,
        //     action: "CUSTOMER_CREATED",
        //     entityType: "Customer",
        //     entityId: c.id,
        //     meta: { name: c.name, phone: c.phone },
        //   },
        // });

        return c;
      });

      return sendSuccess(res, { ...customer, creditLimit: Number(customer.creditLimit) }, 201);
    } catch (err: unknown) {
      console.error("[POST /api/v1/customers]", err);
      return sendError(res, 500, "SERVER_ERROR", "Failed to create customer.");
    }
  }

  return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
}

export default requireAuth(handler);
