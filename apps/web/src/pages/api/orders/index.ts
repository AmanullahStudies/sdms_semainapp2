import type { NextApiResponse } from "next";
import { requireAuth, requireRole, sendError, sendSuccess } from "@/core/lib/rbac";
import type { AuthenticatedRequest } from "@/core/lib/rbac";
import { prisma } from "../../../lib/prisma";
import { calculateLineItem, calculateOrderTotals } from "../../../core/lib/invoice";

export const config = {
  api: { bodyParser: true },
};

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method === "GET") {
    try {
      const currentUserId = (req.user as any)?.id || (req.user as any)?.userId;
      const where = req.user?.role === "SALESMAN" ? { salesmanId: currentUserId } : {};

      const orders = await prisma.order.findMany({
        where,
        orderBy: { createdAt: "desc" },
        include: {
          customer: true,
          items: { include: { product: true, productUnit: true } }
        },
      });
      return sendSuccess(res, orders);
    } catch (error: any) {
      console.error("[GET /api/orders]", error);
      return sendError(res, 500, "SERVER_ERROR", "Failed to fetch orders");
    }
  }

  if (req.method === "POST") {
    try {
      const { customerId, items, note, discountAmount, taxRate } = req.body;
      if (!items || items.length === 0) {
        return sendError(res, 400, "BAD_REQUEST", "Cart is empty.");
      }

      const currentUserId = (req.user as any)?.id || (req.user as any)?.userId;
      let salesmanId = req.body.salesmanId;
      if (!salesmanId) {
        if (req.user?.role === "SALESMAN") {
          salesmanId = currentUserId;
        } else {
          const defaultUser = await prisma.user.findFirst({ where: { role: "SALESMAN" } });
          if (defaultUser) salesmanId = defaultUser.id;
        }
      }

      const overallDiscount = Number(discountAmount || 0);
      const overallTaxRate = Number(taxRate || 0);

      const calculatedItems = [];
      const orderItemsData = [];

      for (const item of items) {
        const unit = await prisma.productUnit.findUnique({
          where: { id: item.productUnitId },
          include: { product: true }
        });
        if (!unit) continue;
        
        const qty = Number(item.quantity);
        const price = item.unitPrice !== undefined && item.unitPrice !== null ? Number(item.unitPrice) : Number(unit.salePrice);
        const discountPct = item.discountPct !== undefined && item.discountPct !== null ? Number(item.discountPct) : 0;
        
        // If overall tax is used, line-level tax is 0. Otherwise use item-level or product default.
        const taxPct = overallTaxRate > 0 ? 0 : (item.taxPct !== undefined && item.taxPct !== null ? Number(item.taxPct) : Number(unit.product.taxPercent || 0));

        const calc = calculateLineItem({
          quantity: qty,
          unitPrice: price,
          discountPct,
          taxPct,
          baseRatio: unit.baseRatio
        });

        calculatedItems.push(calc);

        orderItemsData.push({
          productId: item.productId,
          productUnitId: item.productUnitId,
          quantity: qty,
          baseQty: calc.baseQty,
          unitPrice: price,
          taxPct: taxPct,
          discountPct: discountPct,
          lineTotal: calc.lineTotal
        });
      }

      const totals = calculateOrderTotals(calculatedItems, {
        overallDiscount,
        overallTaxRate
      });

      const mobId = `MOB-${Math.floor(100000 + Math.random() * 900000)}`;

      const newOrder = await prisma.order.create({
        data: {
          localId: mobId,
          customerId,
          salesmanId,
          status: "PENDING_APPROVAL",
          note,
          subtotal: totals.subtotal,
          taxAmount: totals.taxAmount,
          discountAmount: totals.discountAmount,
          totalAmount: totals.totalAmount,
          items: { create: orderItemsData }
        },
        include: { customer: true }
      });

      return res.status(201).json({ success: true, order: newOrder, message: "Order created!" });
    } catch (error: any) {
      console.error("[POST /api/orders]", error);
      return sendError(res, 500, "SERVER_ERROR", "Failed to save order.");
    }
  }

  return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed");
}

export default requireAuth(requireRole("ADMIN", "MANAGER", "SALESMAN")(handler));