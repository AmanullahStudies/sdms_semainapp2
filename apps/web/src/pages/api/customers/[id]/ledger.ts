import type { NextApiResponse } from "next";
import { requireAuth, requireRole, sendSuccess, sendError } from "@/core/lib/rbac";
import type { AuthenticatedRequest } from "@/core/lib/rbac";
import { prisma } from "@/lib/prisma";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  const { id } = req.query;
  
  if (req.method !== "GET") return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
  if (!id || typeof id !== "string") return sendError(res, 422, "VALIDATION_ERROR", "Invalid Customer ID.");

  try {
    const customer = await prisma.customer.findUnique({ where: { id } });
    if (!customer) return sendError(res, 404, "NOT_FOUND", "Customer not found.");

    // Get ONLY Approved Orders (Debits)
    const orders = await prisma.order.findMany({
      where: { customerId: id, status: "APPROVED" },
      select: { id: true, localId: true, totalAmount: true, createdAt: true }
    });

    // Get ONLY Verified Payments (Credits)
    const payments = await prisma.payment.findMany({
      where: { customerId: id, status: "VERIFIED" },
      select: { id: true, amount: true, method: true, createdAt: true }
    });

    // Merge into a single transaction ledger
    const transactions = [
      ...orders.map(o => ({
        id: o.id,
        date: o.createdAt,
        type: "INVOICE",
        ref: o.localId || o.id.substring(0, 8),
        debit: Number(o.totalAmount),
        credit: 0
      })),
      ...payments.map(p => ({
        id: p.id,
        date: p.createdAt,
        type: "PAYMENT",
        ref: p.method,
        debit: 0,
        credit: Number(p.amount)
      }))
    ];

    // Sort oldest to newest to calculate running balance accurately
    transactions.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    let runningBalance = 0;
    const ledger = transactions.map(t => {
      runningBalance += t.debit - t.credit;
      return { ...t, balance: runningBalance };
    });

    // Reverse array to show newest transactions at the top of the UI
    ledger.reverse();

    return sendSuccess(res, {
      customer,
      ledger,
      currentBalance: runningBalance
    });
  } catch (err) {
    console.error("[GET /api/customers/:id/ledger]", err);
    return sendError(res, 500, "SERVER_ERROR", "Failed to load ledger.");
  }
}

export default requireAuth(requireRole("ADMIN", "MANAGER", "SALESMAN")(handler));
