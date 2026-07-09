import type { NextApiResponse } from "next";
import { requireAuth, sendSuccess, sendError } from "@/core/lib/rbac";
import type { AuthenticatedRequest } from "@/core/lib/rbac";
import { prisma } from "@/lib/prisma";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method === "GET") {
    try {
      const payments = await prisma.payment.findMany({
        include: { customer: true, loggedBy: true },
        orderBy: { createdAt: 'desc' } // FIXED: Changed 'date' to 'createdAt'
      });
      return sendSuccess(res, payments);
    } catch (err: any) {
      return sendError(res, 500, "SERVER_ERROR", "Failed to fetch payments.");
    }
  }

  if (req.method === "POST") {
    const { customerId, amount, method, notes } = req.body;

    if (!customerId || !amount || Number(amount) <= 0) {
      return sendError(res, 422, "VALIDATION_ERROR", "Valid customer and amount required.");
    }

    try {
      const salesman = await prisma.user.findFirst({
        where: { role: "SALESMAN" }
      });

      const payment = await prisma.payment.create({
        data: {
          customerId,
          amount: Number(amount),
          method: method || "CASH",
          note: notes, // FIXED: Changed 'notes' to 'note' based on the terminal hint
          loggedById: salesman?.id || "", 
          status: "PENDING_VERIFICATION"
        }
      });

      return sendSuccess(res, payment);
    } catch (err: any) {
      console.error("[PAYMENT OVERRIDE ERROR]", err);
      return sendError(res, 500, "SERVER_ERROR", "Failed to log payment safely.");
    }
  }

  return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
}

export default requireAuth(handler);
