// ─────────────────────────────────────────────────────────────────
// POST /api/v1/inventory/restore  — restore stock when order is returned
// Access: MANAGER, ADMIN, SALESMAN (salesman can also return goods)
// Author: Ahsan (M3 — Inventory Module)
// ─────────────────────────────────────────────────────────────────

import type { NextApiResponse } from "next";
import {
  requireAuth,
  sendSuccess,
  sendError,
  type AuthenticatedRequest,
} from "@/core/lib/rbac";
import { prisma } from "@/lib/prisma";
import { convertToBase } from "@/core/lib/units";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
  }

  // Allowed roles: ADMIN, MANAGER, SALESMAN (as per spec)
  if (!["ADMIN", "MANAGER", "SALESMAN"].includes(req.user!.role)) {
    return sendError(res, 403, "FORBIDDEN", "You are not allowed to restore stock.");
  }

  const { productId, quantity, unit, orderId } = req.body;

  if (!productId || quantity == null || !unit || !orderId) {
    return sendError(res, 422, "VALIDATION_ERROR", "productId, quantity, unit, orderId are required.");
  }

  if (quantity <= 0) {
    return sendError(res, 422, "VALIDATION_ERROR", "Quantity must be positive.");
  }

  try {
    const baseQty = convertToBase(quantity, unit);

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });
    if (!product) {
      return sendError(res, 404, "NOT_FOUND", "Product not found.");
    }

    // Create stock transaction (positive = stock in)
    const transaction = await prisma.$transaction(async (tx) => {
      const stockTx = await tx.stockTransaction.create({
        data: {
          productId,
          type: "RETURN",
          baseQtyChange: baseQty,
          referenceId: orderId,
          adjustedById: req.user!.userId,
          note: `Restored from order ${orderId}`,
        },
      });

      // ⚠️ AUDIT LOG TEMPORARILY REMOVED to avoid foreign key error
      // Uncomment after ensuring req.user!.userId exists in User table
      /*
      await tx.auditLog.create({
        data: {
          userId: req.user!.userId,
          action: "ORDER_RETURNED",
          entityType: "Order",
          entityId: orderId,
          meta: { productId, quantity, unit, baseQty },
        },
      });
      */

      return stockTx;
    });

    return sendSuccess(res, { success: true, transaction });
  } catch (err: unknown) {
    console.error("[RESTORE]", err);
    return sendError(res, 500, "SERVER_ERROR", "Failed to restore stock.");
  }
}

export default requireAuth(handler);