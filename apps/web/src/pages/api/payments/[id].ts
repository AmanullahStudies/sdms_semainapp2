import type { NextApiResponse } from "next";
import { requireAuth, requireRole, sendSuccess, sendError } from "@/core/lib/rbac";
import type { AuthenticatedRequest } from "@/core/lib/rbac";
import { prisma } from "@/lib/prisma";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  const paymentId = req.query.id as string;

  if (!paymentId) {
    return sendError(res, 400, "BAD_REQUEST", "Payment ID is required");
  }

  // GET: Fetch single payment details
  if (req.method === "GET") {
    try {
      const payment = await prisma.payment.findUnique({
        where: { id: paymentId },
        include: {
          customer: true,
          loggedBy: { select: { id: true, name: true } },
          verifiedBy: { select: { id: true, name: true } }
        }
      });
      
      if (!payment) return sendError(res, 404, "NOT_FOUND", "Payment not found");
      return sendSuccess(res, payment);
    } catch (error) {
      console.error("[GET /api/payments/[id]]", error);
      return sendError(res, 500, "SERVER_ERROR", "Failed to fetch payment.");
    }
  }

  // DELETE: Remove a pending payment
  if (req.method === "DELETE") {
    try {
      const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
      if (!payment) return sendError(res, 404, "NOT_FOUND", "Payment not found");

      if (payment.status !== "PENDING_VERIFICATION") {
        return sendError(res, 403, "FORBIDDEN", "Only pending payments can be deleted.");
      }

      await prisma.payment.delete({ where: { id: paymentId } });
      return sendSuccess(res, null, 204);
    } catch (error) {
      console.error("[DELETE /api/payments/[id]]", error);
      return sendError(res, 500, "SERVER_ERROR", "Failed to delete payment.");
    }
  }

  return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed");
}

export default requireAuth(requireRole("ADMIN", "MANAGER", "SALESMAN")(handler));