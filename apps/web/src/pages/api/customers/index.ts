import type { NextApiResponse } from "next";
import { requireAuth, requireRole, sendSuccess, sendError } from "@/core/lib/rbac";
import type { AuthenticatedRequest } from "@/core/lib/rbac";
import { prisma } from "@/lib/prisma";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method === "GET") {
    try {
      const customers = await prisma.customer.findMany({
        include: {
          orders: { where: { status: "APPROVED" }, select: { totalAmount: true } },
          payments: { where: { status: "VERIFIED" }, select: { amount: true } }
        },
        orderBy: { name: "asc" }
      });

      const data = customers.map(c => {
        const totalInvoiced = c.orders.reduce((acc, o) => acc + Number(o.totalAmount), 0);
        const totalPaid = c.payments.reduce((acc, p) => acc + Number(p.amount), 0);
        return {
          id: c.id,
          name: c.name,
          phone: c.phone,
          area: c.area,
          isActive: c.isActive,
          balance: {
            totalInvoiced,
            totalPaid,
            outstanding: totalInvoiced - totalPaid
          }
        };
      });

      return sendSuccess(res, data);
    } catch (err) {
      console.error("[GET /api/customers]", err);
      return sendError(res, 500, "SERVER_ERROR", "Failed to fetch customers.");
    }
  }

  if (req.method === "POST") {
    // Only ADMIN and MANAGER can create
    if (req.user!.role === "SALESMAN") {
      return sendError(res, 403, "FORBIDDEN", "Salesmen cannot create customers.");
    }

    try {
      const { name, phone, address, area, creditLimit } = req.body;
      if (!name || !phone) return sendError(res, 422, "VALIDATION_ERROR", "Name and phone are required.");

      const existing = await prisma.customer.findUnique({ where: { phone } });
      if (existing) return sendError(res, 409, "CONFLICT", "Customer with this phone already exists.");

      const customer = await prisma.customer.create({
        data: { name, phone, address, area, creditLimit: creditLimit || 0 }
      });

      return sendSuccess(res, customer, 201);
    } catch (err) {
      console.error("[POST /api/customers]", err);
      return sendError(res, 500, "SERVER_ERROR", "Failed to create customer.");
    }
  }

  return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
}

export default requireAuth(requireRole("ADMIN", "MANAGER", "SALESMAN")(handler));
