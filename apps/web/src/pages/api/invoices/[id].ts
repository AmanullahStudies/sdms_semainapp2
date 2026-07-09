import type { NextApiResponse } from "next";
import { prisma } from "../../../lib/prisma";
import {
  requireAuth,
  sendSuccess,
  sendError,
  type AuthenticatedRequest,
  type AuthenticatedHandler,
} from "../../../core/lib/rbac";

/**
 * GET /api/invoices/[id]
 *
 * Retrieves a single invoice detail (an approved or returned order with an invoice number).
 * Invoices are immutable. Requests to modify or delete invoices are rejected with 403 Forbidden.
 *
 * Auth: Any authenticated user.
 * - Salesman can only view invoices of their own orders.
 * - Manager/Admin can view any invoice.
 */
async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  const { id } = req.query;

  // Invoice is immutable - no PUT, PATCH, or DELETE allowed
  if (req.method === "PUT" || req.method === "PATCH" || req.method === "DELETE") {
    return sendError(
      res,
      403,
      "FORBIDDEN",
      "Invoice is immutable and cannot be modified or deleted."
    );
  }

  if (req.method !== "GET") {
    return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
  }

  if (!id || typeof id !== "string") {
    return sendError(res, 400, "VALIDATION_ERROR", "Invoice/Order ID is required.");
  }

  try {
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        customer: true,
        salesman: {
          select: { id: true, name: true, email: true, role: true },
        },
        approver: {
          select: { id: true, name: true, email: true, role: true },
        },
        items: {
          include: {
            product: true,
            productUnit: true,
          },
        },
      },
    });

    // If order not found, doesn't have an invoice number, or has a status that is not approved/returned
    if (
      !order ||
      !order.invoiceNumber ||
      (order.status !== "APPROVED" && order.status !== "RETURNED")
    ) {
      return sendError(res, 404, "NOT_FOUND", "Invoice not found or not approved.");
    }

    const user = req.user!;
    // Salesman can only view their own invoices
    if (user.role === "SALESMAN" && order.salesmanId !== user.userId) {
      return sendError(
        res,
        403,
        "FORBIDDEN",
        "Access denied. You can only view your own invoices."
      );
    }

    return sendSuccess(res, order);
  } catch (error) {
    console.error("Error fetching invoice:", error);
    return sendError(res, 500, "SERVER_ERROR", "Failed to fetch invoice.");
  }
}

export default requireAuth(handler as AuthenticatedHandler);