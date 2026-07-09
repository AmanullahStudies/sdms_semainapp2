import type { NextApiResponse } from "next";
import { requireAuth, sendSuccess, sendError, type AuthenticatedRequest } from "@/core/lib/rbac";
import { prisma } from "@/lib/prisma";
import { convertToBase } from "@/core/lib/units";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== "POST") return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");

  if (!["ADMIN", "MANAGER"].includes(req.user!.role)) {
    return sendError(res, 403, "FORBIDDEN", "Only ADMIN or MANAGER can deduct stock.");
  }

  const { productId, quantity, unit, orderId } = req.body;
  if (!productId || !quantity || !unit || !orderId) {
    return sendError(res, 422, "VALIDATION_ERROR", "productId, quantity, unit, orderId are required.");
  }

  try {
    const baseQty = convertToBase(quantity, unit);
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { stockTransactions: { select: { baseQtyChange: true } } },
    });
    if (!product) return sendError(res, 404, "NOT_FOUND", "Product not found.");

    const currentStock = product.stockTransactions.reduce((sum, tx) => sum + tx.baseQtyChange, 0);
    if (currentStock < baseQty) {
      return sendError(res, 400, "INSUFFICIENT_STOCK", "Not enough stock.");
    }

    const transaction = await prisma.$transaction(async (tx) => {
      const stockTx = await tx.stockTransaction.create({
        data: {
          productId,
          type: "INVOICE_DEDUCTION",
          baseQtyChange: -baseQty,
          referenceId: orderId,
          adjustedById: req.user!.userId,
          note: `Deducted for order ${orderId}`,
        },
      });

      // ✅ AUDIT LOG REMOVED – to avoid foreign key error (uncomment later)
      /*
      await tx.auditLog.create({
        data: {
          userId: req.user!.userId,
          action: "STOCK_ADJUSTED",
          entityType: "Order",
          entityId: orderId,
          meta: { productId, quantity, unit, baseQty, type: "INVOICE_DEDUCTION" },
        },
      });
      */

      return stockTx;
    });

    return sendSuccess(res, { success: true, transaction });
  } catch (err) {
    console.error("[DEDUCT]", err);
    return sendError(res, 500, "SERVER_ERROR", "Failed to deduct stock.");
  }
}

export default requireAuth(handler);