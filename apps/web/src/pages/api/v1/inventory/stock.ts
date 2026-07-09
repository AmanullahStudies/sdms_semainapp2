// ─────────────────────────────────────────────────────────────────
// GET  /api/v1/inventory/stock         — all products with stock levels
// POST /api/v1/inventory/stock         — manual stock adjustment (ADMIN/MANAGER)
//
// Author: Ahsan (M3 — Product & Inventory Module)
// Rule: Stock = SUM(baseQtyChange) from StockTransaction table.
//       Never store stock as a direct number.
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
  // ── GET — Full inventory overview ──────────────────────────────
  if (req.method === "GET") {
    try {
      const products = await prisma.product.findMany({
        where: { isActive: true },
        include: {
          units: { orderBy: { baseRatio: "asc" } },
          stockTransactions: { select: { baseQtyChange: true } },
        },
        orderBy: { name: "asc" },
      });

      // Batch: get reserved qty for all products in pending orders
      const pendingItems = await prisma.orderItem.groupBy({
        by: ["productId"],
        _sum: { baseQty: true },
        where: { order: { status: "PENDING_APPROVAL" } },
      });

      const reservedMap = new Map<string, number>();
      for (const item of pendingItems) {
        reservedMap.set(item.productId, item._sum.baseQty ?? 0);
      }

      const inventory = products.map((p) => {
        const currentStock = p.stockTransactions.reduce(
          (sum, tx) => sum + tx.baseQtyChange,
          0
        );
        const reserved = reservedMap.get(p.id) ?? 0;
        const available = Math.max(0, currentStock - reserved);

        // Find the PRIMARY unit for display (largest unit)
        const primaryUnit = p.units.find((u) => u.unitType === "PRIMARY");
        const baseUnit = p.units.find((u) => u.unitType === "BASE");

        return {
          id: p.id,
          name: p.name,
          sku: p.sku,
          units: p.units.map((u) => ({ ...u, salePrice: Number(u.salePrice), costPrice: Number(u.costPrice) })),
          currentStockBase: currentStock,
          reservedStockBase: reserved,
          availableStockBase: available,
          // Convenience: display in largest available unit
          displayUnit: primaryUnit?.unitName ?? baseUnit?.unitName ?? "unit",
          displayRatio: primaryUnit?.baseRatio ?? 1,
        };
      });

      return sendSuccess(res, inventory);
    } catch (err: unknown) {
      console.error("[GET /api/v1/inventory/stock]", err);
      return sendError(res, 500, "SERVER_ERROR", "Failed to fetch inventory.");
    }
  }

  // ── POST — Manual stock adjustment (ADMIN/MANAGER only) ────────
  if (req.method === "POST") {
    if (!["ADMIN", "MANAGER"].includes(req.user!.role)) {
      return sendError(res, 403, "FORBIDDEN", "Only ADMIN or MANAGER can adjust stock.");
    }

    try {
      const { productId, baseQtyChange, note, type } = req.body;

      if (!productId || baseQtyChange == null) {
        return sendError(res, 422, "VALIDATION_ERROR", "productId and baseQtyChange are required.");
      }

      if (baseQtyChange === 0) {
        return sendError(res, 422, "VALIDATION_ERROR", "baseQtyChange cannot be 0.");
      }

      const allowedTypes = ["PURCHASE", "ADJUSTMENT", "RETURN"];
      const txType = type && allowedTypes.includes(type) ? type : "ADJUSTMENT";

      const product = await prisma.product.findUnique({ where: { id: productId } });
      if (!product) return sendError(res, 404, "NOT_FOUND", "Product not found.");

      const transaction = await prisma.$transaction(async (tx) => {
        const stockTx = await tx.stockTransaction.create({
          data: {
            productId,
            type: txType,
            baseQtyChange: Number(baseQtyChange),
            note: note?.trim() || null,
            adjustedById: req.user!.userId,
          },
        });

        await tx.auditLog.create({
          data: {
            userId: req.user!.userId,
            action: "STOCK_ADJUSTED",
            entityType: "Product",
            entityId: productId,
            meta: { type: txType, baseQtyChange: Number(baseQtyChange), note },
          },
        });

        return stockTx;
      });

      return sendSuccess(res, transaction, 201);
    } catch (err: unknown) {
      console.error("[POST /api/v1/inventory/stock]", err);
      return sendError(res, 500, "SERVER_ERROR", "Failed to adjust stock.");
    }
  }

  return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
}

export default requireAuth(handler);
