// ─────────────────────────────────────────────────────────────────
// GET   /api/v1/customers/:id  — single customer + balance summary
// PATCH /api/v1/customers/:id  — update customer details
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
  const { id } = req.query;
  if (typeof id !== "string") {
    return sendError(res, 400, "VALIDATION_ERROR", "Invalid customer ID.");
  }

  // ── GET — Customer detail with balance ────────────────────────
  if (req.method === "GET") {
    try {
      const customer = await prisma.customer.findUnique({
        where: { id },
        include: {
          orders: {
            where: { status: "APPROVED" },
            select: { id: true, totalAmount: true, invoiceNumber: true, invoicedAt: true, status: true },
            orderBy: { createdAt: "desc" },
            take: 20,
          },
          payments: {
            where: { status: "VERIFIED" },
            select: { id: true, amount: true, method: true, createdAt: true },
            orderBy: { createdAt: "desc" },
            take: 20,
          },
        },
      });

      if (!customer) return sendError(res, 404, "NOT_FOUND", "Customer not found.");

      // Balance: ledger-based (per M9/PROJECT.md rule)
      const totalInvoicedAgg = await prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: { customerId: id, status: "APPROVED" },
      });
      const totalPaidAgg = await prisma.payment.aggregate({
        _sum: { amount: true },
        where: { customerId: id, status: "VERIFIED" },
      });

      const totalInvoiced = Number(totalInvoicedAgg._sum.totalAmount ?? 0);
      const totalPaid = Number(totalPaidAgg._sum.amount ?? 0);
      const outstanding = totalInvoiced - totalPaid;

      return sendSuccess(res, {
        ...customer,
        creditLimit: Number(customer.creditLimit),
        balance: { totalInvoiced, totalPaid, outstanding },
      });
    } catch (err: unknown) {
      console.error("[GET /api/v1/customers/:id]", err);
      return sendError(res, 500, "SERVER_ERROR", "Failed to fetch customer.");
    }
  }

  // ── PATCH — Update customer (ADMIN/MANAGER only) ───────────────
  if (req.method === "PATCH") {
    if (!["ADMIN", "MANAGER"].includes(req.user!.role)) {
      return sendError(res, 403, "FORBIDDEN", "Only ADMIN or MANAGER can update customers.");
    }

    try {
      const customer = await prisma.customer.findUnique({ where: { id } });
      if (!customer) return sendError(res, 404, "NOT_FOUND", "Customer not found.");

      const { name, phone, address, area, creditLimit, isActive } = req.body;

      // If phone change, check uniqueness
      if (phone && phone.trim() !== customer.phone) {
        const existing = await prisma.customer.findUnique({ where: { phone: phone.trim() } });
        if (existing) {
          return sendError(res, 409, "CONFLICT", "A customer with this phone number already exists.");
        }
      }

      const updated = await prisma.$transaction(async (tx) => {
        const c = await tx.customer.update({
          where: { id },
          data: {
            ...(name !== undefined && { name: name.trim() }),
            ...(phone !== undefined && { phone: phone.trim() }),
            ...(address !== undefined && { address: address?.trim() || null }),
            ...(area !== undefined && { area: area?.trim() || null }),
            ...(creditLimit !== undefined && { creditLimit: Number(creditLimit) }),
            ...(isActive !== undefined && { isActive }),
          },
        });

        await tx.auditLog.create({
          data: {
            userId: req.user!.userId,
            action: "CUSTOMER_UPDATED",
            entityType: "Customer",
            entityId: id,
            meta: { changes: req.body },
          },
        });

        return c;
      });

      return sendSuccess(res, { ...updated, creditLimit: Number(updated.creditLimit) });
    } catch (err: unknown) {
      console.error("[PATCH /api/v1/customers/:id]", err);
      return sendError(res, 500, "SERVER_ERROR", "Failed to update customer.");
    }
  }

  return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
}

export default requireAuth(handler);
