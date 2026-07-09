import type { NextApiResponse } from "next";
import { requireAuth, requireRole, sendSuccess, sendError } from "@/core/lib/rbac";
import type { AuthenticatedRequest } from "@/core/lib/rbac";
import { prisma } from "@/lib/prisma";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== "GET") return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");

  try {
    // 1. Total Active Salesmen
    const activeSalesmen = await prisma.user.count({
      where: { role: "SALESMAN", isActive: true }
    });

    // 2. Pending Approvals Count
    const pendingOrders = await prisma.order.count({
      where: { status: "PENDING_APPROVAL" }
    });

    // 3. Today's Orders
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const todaysOrders = await prisma.order.count({
      where: { createdAt: { gte: startOfDay } }
    });

    // 4. Company-Wide Outstanding Balance
    const ordersTotal = await prisma.order.aggregate({
      where: { status: "APPROVED" },
      _sum: { totalAmount: true }
    });
    
    const paymentsTotal = await prisma.payment.aggregate({
      where: { status: "VERIFIED" },
      _sum: { amount: true }
    });

    const totalInvoiced = Number(ordersTotal._sum.totalAmount || 0);
    const totalPaid = Number(paymentsTotal._sum.amount || 0);
    const totalOutstanding = totalInvoiced - totalPaid;

    return sendSuccess(res, {
      activeSalesmen,
      pendingOrders,
      todaysOrders,
      totalOutstanding
    });

  } catch (err) {
    console.error("[GET /api/dashboard/stats]", err);
    return sendError(res, 500, "SERVER_ERROR", "Failed to load dashboard stats.");
  }
}

export default requireAuth(requireRole("ADMIN", "MANAGER")(handler));
