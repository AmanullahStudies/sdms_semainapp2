import type { NextApiResponse } from "next";
import { prisma } from "../../../../lib/prisma";
import {
  requireAuth,
  sendSuccess,
  sendError,
  type AuthenticatedRequest,
  type AuthenticatedHandler,
} from "../../../../core/lib/rbac";

/**
 * PATCH /api/orders/[id]/return
 *
 * Marks an APPROVED order as RETURNED and restores stock.
 * Only APPROVED orders can be returned (not PENDING, REJECTED, or already RETURNED).
 *
 * In a $transaction:
 *   1. Update order status → RETURNED
 *   2. Insert StockTransaction (RETURN, +baseQty) per item
 *   3. Insert AuditLog: ORDER_RETURNED
 *
 * Auth: SALESMAN, MANAGER, or ADMIN.
 */
async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== "PATCH") {
    return sendError(res, 405, "METHOD_NOT_ALLOWED", "Use PATCH method.");
  }

  const user = req.user!;
  const { id } = req.query;
  const { reason } = req.body;

  if (!id || typeof id !== "string") {
    return sendError(res, 400, "VALIDATION_ERROR", "Order ID is required.");
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      // Fetch order with items
      const order = await tx.order.findUnique({
        where: { id },
        include: {
          items: {
            include: { product: true },
          },
        },
      });

      if (!order) {
        throw new Error("NOT_FOUND:Order not found.");
      }

      if (order.status !== "APPROVED") {
        throw new Error(
          `CONFLICT:Only APPROVED orders can be returned. Current status is ${order.status}.`
        );
      }

      // Salesman can only return their own orders
      if (user.role === "SALESMAN" && order.salesmanId !== user.userId) {
        throw new Error(
          "FORBIDDEN:You can only return your own orders."
        );
      }

      // Step 1: Update order status
      const returnedOrder = await tx.order.update({
        where: { id },
        data: { status: "RETURNED" },
        include: {
          customer: true,
          salesman: {
            select: { id: true, name: true, email: true, role: true },
          },
          approver: {
            select: { id: true, name: true, email: true, role: true },
          },
          items: {
            include: { product: true, productUnit: true },
          },
        },
      });

      // Step 2: Restore stock — insert positive StockTransaction for each item
      for (const item of order.items) {
        await tx.stockTransaction.create({
          data: {
            productId: item.productId,
            type: "RETURN",
            baseQtyChange: item.baseQty, // positive = stock back in
            note: `Return of order ${order.invoiceNumber || order.id} - ${item.product.name}`,
            referenceId: order.id,
            adjustedById: user.userId,
          },
        });
      }

      // Step 3: AuditLog
      await tx.auditLog.create({
        data: {
          userId: user.userId,
          action: "ORDER_RETURNED",
          entityType: "Order",
          entityId: order.id,
          meta: {
            invoiceNumber: order.invoiceNumber,
            totalAmount: Number(order.totalAmount),
            reason: reason || null,
            itemCount: order.items.length,
          },
          ipAddress:
            (req.headers["x-forwarded-for"] as string) ||
            req.socket?.remoteAddress ||
            null,
        },
      });

      return returnedOrder;
    });

    return sendSuccess(res, result);
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Error returning order:", err);

    if (err.message?.includes(":")) {
      const [code, message] = err.message.split(":", 2);
      if (code === "NOT_FOUND") return sendError(res, 404, "NOT_FOUND", message);
      if (code === "CONFLICT") return sendError(res, 409, "CONFLICT", message);
      if (code === "FORBIDDEN") return sendError(res, 403, "FORBIDDEN", message);
    }

    return sendError(res, 500, "SERVER_ERROR", "Failed to return order.");
  }
}

export default requireAuth(handler as AuthenticatedHandler);