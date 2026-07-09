import type { NextApiResponse } from "next";
import { requireAuth, requireRole, sendSuccess, sendError } from "@/core/lib/rbac";
import type { AuthenticatedRequest } from "@/core/lib/rbac";
import { prisma } from "@/lib/prisma";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  const orderId = req.query.id as string;

  if (!orderId) {
    return sendError(res, 400, "BAD_REQUEST", "Order ID is required");
  }

  // GET: Fetch a single order with items
  if (req.method === "GET") {
    try {
      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: {
          customer: true,
          salesman: { select: { id: true, name: true } },
          approver: { select: { id: true, name: true } },
          items: {
            include: {
              product: { include: { units: true } },
              productUnit: true
            }
          }
        }
      });

      if (!order) return sendError(res, 404, "NOT_FOUND", "Order not found");

      // Salesmen can only view their own orders
      const userId = (req.user as any).id || (req.user as any).userId;
      if (req.user!.role === "SALESMAN" && order.salesmanId !== userId) {
        return sendError(res, 403, "FORBIDDEN", "You can only view your own orders.");
      }

      return sendSuccess(res, order);
    } catch (error) {
      console.error("[GET /api/orders/[id]]", error);
      return sendError(res, 500, "SERVER_ERROR", "Failed to fetch order");
    }
  }

  // DELETE: Remove a DRAFT order
  if (req.method === "DELETE") {
    try {
      const order = await prisma.order.findUnique({ where: { id: orderId } });
      if (!order) return sendError(res, 404, "NOT_FOUND", "Order not found");

      // Only allow deleting drafts
      if (order.status !== "DRAFT_LOCAL" && order.status !== "PENDING_APPROVAL") {
        return sendError(res, 403, "FORBIDDEN", "Only draft or pending orders can be deleted.");
      }

      const userId = (req.user as any).id || (req.user as any).userId;
      if (req.user!.role === "SALESMAN" && order.salesmanId !== userId) {
        return sendError(res, 403, "FORBIDDEN", "You can only delete your own orders.");
      }

      // Delete items first, then the order (Transaction)
      await prisma.$transaction([
        prisma.orderItem.deleteMany({ where: { orderId: orderId } }),
        prisma.order.delete({ where: { id: orderId } })
      ]);

      return sendSuccess(res, null, 204);
    } catch (error) {
      console.error("[DELETE /api/orders/[id]]", error);
      return sendError(res, 500, "SERVER_ERROR", "Failed to delete order");
    }
  }

  return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed");
}

export default requireAuth(requireRole("ADMIN", "MANAGER", "SALESMAN")(handler));