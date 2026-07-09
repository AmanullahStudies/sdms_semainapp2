import type { NextApiResponse } from "next";
import { prisma } from "../../../lib/prisma";
import {
  requireAuth,
  requireRole,
  sendSuccess,
  sendError,
  type AuthenticatedRequest,
  type AuthenticatedHandler,
} from "../../../core/lib/rbac";

/**
 * GET /api/invoices
 *
 * Lists all invoices (orders with a non-null invoiceNumber and status APPROVED or RETURNED).
 * Filters by 'from' and 'to' date range on the 'invoicedAt' field.
 *
 * Auth: MANAGER or ADMIN only.
 */
async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
  }

  const { from, to, page = "1", pageSize = "20" } = req.query;

  const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
  const size = Math.min(100, Math.max(1, parseInt(pageSize as string, 10) || 20));
  const skip = (pageNum - 1) * size;

  // Build WHERE clause: only include orders that have an invoice number
  const where: any = {
    invoiceNumber: { not: null },
    status: { in: ["APPROVED", "RETURNED"] },
  };

  // Date range filters (applied on the invoicedAt field)
  if (from && typeof from === "string") {
    const fromDate = new Date(from);
    if (!isNaN(fromDate.getTime())) {
      where.invoicedAt = {
        ...where.invoicedAt,
        gte: fromDate,
      };
    } else {
      return sendError(res, 400, "VALIDATION_ERROR", "Invalid 'from' date format.");
    }
  }

  if (to && typeof to === "string") {
    const toDate = new Date(to);
    if (!isNaN(toDate.getTime())) {
      where.invoicedAt = {
        ...where.invoicedAt,
        lte: toDate,
      };
    } else {
      return sendError(res, 400, "VALIDATION_ERROR", "Invalid 'to' date format.");
    }
  }

  try {
    const [invoices, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          customer: true,
          salesman: {
            select: { id: true, name: true, email: true, role: true },
          },
        },
        orderBy: { invoicedAt: "desc" },
        skip,
        take: size,
      }),
      prisma.order.count({ where }),
    ]);

    return sendSuccess(res, {
      invoices,
      pagination: {
        page: pageNum,
        pageSize: size,
        total,
      },
    });
  } catch (error) {
    console.error("Error fetching invoices:", error);
    return sendError(res, 500, "SERVER_ERROR", "Failed to fetch invoices.");
  }
}

export default requireAuth(
  requireRole("MANAGER", "ADMIN")(handler as AuthenticatedHandler)
);
