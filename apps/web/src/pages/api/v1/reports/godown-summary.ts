import type { NextApiResponse } from "next";
import { prisma } from "../../../../lib/prisma";
import {
  requireAuth,
  requireRole,
  sendSuccess,
  sendError,
  type AuthenticatedRequest,
  type AuthenticatedHandler,
} from "../../../../core/lib/rbac";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
  }

  const { startInvoice, endInvoice, startDate, endDate, year } = req.query;

  // 1. Build the Order filter conditions
  const orderWhere: any = {
    status: { in: ["APPROVED", "RETURNED"] },
    invoiceNumber: { not: null },
  };

  // Date filters
  if (startDate && typeof startDate === "string") {
    const fromDate = new Date(startDate);
    if (!isNaN(fromDate.getTime())) {
      orderWhere.invoicedAt = { ...orderWhere.invoicedAt, gte: fromDate };
    } else {
      return sendError(res, 400, "VALIDATION_ERROR", "Invalid 'startDate' format.");
    }
  }

  if (endDate && typeof endDate === "string") {
    const toDate = new Date(endDate);
    if (!isNaN(toDate.getTime())) {
      orderWhere.invoicedAt = { ...orderWhere.invoicedAt, lte: toDate };
    } else {
      return sendError(res, 400, "VALIDATION_ERROR", "Invalid 'endDate' format.");
    }
  }

  // Invoice Number filters
  const selectedYear = year && typeof year === "string" ? year.trim() : new Date().getFullYear().toString();
  
  if (startInvoice && typeof startInvoice === "string") {
    const formattedStart = `INV-${selectedYear}-${startInvoice.trim().padStart(5, "0")}`;
    orderWhere.invoiceNumber = { ...orderWhere.invoiceNumber, gte: formattedStart };
  }
  
  if (endInvoice && typeof endInvoice === "string") {
    const formattedEnd = `INV-${selectedYear}-${endInvoice.trim().padStart(5, "0")}`;
    orderWhere.invoiceNumber = { ...orderWhere.invoiceNumber, lte: formattedEnd };
  }

  try {
    // 2. Query all OrderItems that match the filtered orders
    const orderItems = await prisma.orderItem.findMany({
      where: {
        order: orderWhere,
      },
      include: {
        product: true,
        order: { select: { status: true } },
      },
    });

    // 3. Aggregate results by Product
    const summaryMap = new Map<string, { product: any; totalBaseQty: number; lineTotal: number }>();

    for (const item of orderItems) {
      const prodId = item.productId;
      if (!summaryMap.has(prodId)) {
        summaryMap.set(prodId, {
          product: {
            id: item.product.id,
            name: item.product.name,
            sku: item.product.sku,
          },
          totalBaseQty: 0,
          lineTotal: 0,
        });
      }

      const existing = summaryMap.get(prodId)!;
      // If it's a return, maybe we subtract? 
      // The prompt says "Godown Summary... all invoices within that range... breakdown".
      // Usually Returned items decrease dispatch, but let's assume absolute baseQty for approved dispatches, 
      // or we handle RETURNED by subtracting.
      const multiplier = item.order.status === "RETURNED" ? -1 : 1; 
      
      existing.totalBaseQty += item.baseQty * multiplier;
      existing.lineTotal += Number(item.lineTotal) * multiplier;
    }

    const summary = Array.from(summaryMap.values());
    
    // Sort alphabetically by product name
    summary.sort((a, b) => a.product.name.localeCompare(b.product.name));

    return sendSuccess(res, summary);
  } catch (error) {
    console.error("Error generating Godown summary:", error);
    return sendError(res, 500, "SERVER_ERROR", "Failed to generate Godown summary.");
  }
}

export default requireAuth(
  requireRole("MANAGER", "ADMIN")(handler as AuthenticatedHandler)
);
