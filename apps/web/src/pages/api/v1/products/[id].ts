// ─────────────────────────────────────────────────────────────────
// PATCH  /api/v1/products/:id  — update product info
// DELETE /api/v1/products/:id  — deactivate product (soft delete)
// GET    /api/v1/products/:id  — single product with stock detail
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
    return sendError(res, 400, "VALIDATION_ERROR", "Invalid product ID.");
  }

  // ── GET — Single product with full stock history ───────────────
  if (req.method === "GET") {
    try {
      const product = await prisma.product.findUnique({
        where: { id },
        include: {
          units: { orderBy: { baseRatio: "asc" } },
          stockTransactions: {
            orderBy: { createdAt: "desc" },
            take: 50, // last 50 transactions
            include: { adjustedBy: { select: { name: true, role: true } } },
          },
        },
      });

      if (!product) return sendError(res, 404, "NOT_FOUND", "Product not found.");

      const currentStock = product.stockTransactions.reduce(
        (sum, tx) => sum + tx.baseQtyChange,
        0
      );

      // Reserved stock = sum of baseQty on PENDING_APPROVAL order items
      const reserved = await prisma.orderItem.aggregate({
        _sum: { baseQty: true },
        where: {
          productId: id,
          order: { status: "PENDING_APPROVAL" },
        },
      });
      const reservedQty = reserved._sum.baseQty ?? 0;

      return sendSuccess(res, {
        ...product,
        taxPercent: Number(product.taxPercent),
        units: product.units.map((u) => ({
          ...u,
          salePrice: Number(u.salePrice),
          costPrice: Number(u.costPrice),
        })),
        currentStockBase: currentStock,
        reservedStockBase: reservedQty,
        availableStockBase: Math.max(0, currentStock - reservedQty),
      });
    } catch (err: unknown) {
      console.error("[GET /api/v1/products/:id]", err);
      return sendError(res, 500, "SERVER_ERROR", "Failed to fetch product.");
    }
  }

  // ── PATCH — Update product (ADMIN/MANAGER only) ────────────────
  if (req.method === "PATCH") {
    if (!["ADMIN", "MANAGER"].includes(req.user!.role)) {
      return sendError(res, 403, "FORBIDDEN", "Only ADMIN or MANAGER can update products.");
    }

    try {
      const product = await prisma.product.findUnique({ where: { id } });
      if (!product) return sendError(res, 404, "NOT_FOUND", "Product not found.");

      const { name, description, taxPercent, isActive } = req.body;

      // If SKU change is attempted, block it (SKU is immutable after creation)
      if (req.body.sku && req.body.sku !== product.sku) {
        return sendError(res, 422, "VALIDATION_ERROR", "SKU cannot be changed after product creation.");
      }

      const updated = await prisma.$transaction(async (tx) => {
        const p = await tx.product.update({
          where: { id },
          data: {
            ...(name !== undefined && { name: name.trim() }),
            ...(description !== undefined && { description: description?.trim() || null }),
            ...(taxPercent !== undefined && { taxPercent }),
            ...(isActive !== undefined && { isActive }),
          },
          include: { units: { orderBy: { baseRatio: "asc" } } },
        });

        await tx.auditLog.create({
          data: {
            userId: req.user!.userId,
            action: "PRODUCT_UPDATED",
            entityType: "Product",
            entityId: id,
            meta: { changes: req.body },
          },
        });

        return p;
      });

      return sendSuccess(res, updated);
    } catch (err: unknown) {
      console.error("[PATCH /api/v1/products/:id]", err);
      return sendError(res, 500, "SERVER_ERROR", "Failed to update product.");
    }
  }

  // ── DELETE — Soft delete (set isActive=false) ──────────────────
  if (req.method === "DELETE") {
    if (!["ADMIN", "MANAGER"].includes(req.user!.role)) {
      return sendError(res, 403, "FORBIDDEN", "Only ADMIN or MANAGER can deactivate products.");
    }

    try {
      const product = await prisma.product.findUnique({ where: { id } });
      if (!product) return sendError(res, 404, "NOT_FOUND", "Product not found.");

      await prisma.$transaction(async (tx) => {
        await tx.product.update({ where: { id }, data: { isActive: false } });
        await tx.auditLog.create({
          data: {
            userId: req.user!.userId,
            action: "PRODUCT_UPDATED",
            entityType: "Product",
            entityId: id,
            meta: { action: "deactivated" },
          },
        });
      });

      return sendSuccess(res, { id, deactivated: true });
    } catch (err: unknown) {
      console.error("[DELETE /api/v1/products/:id]", err);
      return sendError(res, 500, "SERVER_ERROR", "Failed to deactivate product.");
    }
  }

  return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
}

export default requireAuth(handler);
