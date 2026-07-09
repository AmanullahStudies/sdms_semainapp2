import type { NextApiResponse } from "next";
import { requireAuth, requireRole, sendSuccess, sendError } from "@/core/lib/rbac";
import type { AuthenticatedRequest } from "@/core/lib/rbac";
import { prisma } from "@/lib/prisma";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  const customerId = req.query.id as string;

  if (!customerId) {
    return sendError(res, 400, "BAD_REQUEST", "Customer ID is required");
  }

  // GET: Fetch single customer details WITH Ledger Data
  if (req.method === "GET") {
    try {
      const customer = await prisma.customer.findUnique({
        where: { id: customerId },
        include: {
          orders: true,
          payments: true
        }
      });
      
      if (!customer) return sendError(res, 404, "NOT_FOUND", "Customer not found");

      // 🧮 Safe Ledger Calculations (Defaults to 0 if anything is missing)
      const totalInvoiced = customer.orders?.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0) || 0;
      const totalPaid = customer.payments?.reduce((sum, payment) => sum + Number(payment.amount || 0), 0) || 0;
      const balance = totalInvoiced - totalPaid;

      // 🛡️ Bulletproof Response (No undefined/null numbers allowed)
      return sendSuccess(res, {
        ...customer,
        creditLimit: customer.creditLimit || 0, // 👈 Yeh line crash rokegi
        totalInvoiced,
        totalPaid,
        balance,
        orders: customer.orders || [],
        payments: customer.payments || []
      });
    } catch (error) {
      console.error("[GET /api/customers/[id]]", error);
      return sendError(res, 500, "SERVER_ERROR", "Failed to fetch customer.");
    }
  }

  // PUT: Update customer details
if (req.method === "PUT" || req.method === "PATCH") {
    try {
      const { name, phone, address, area, creditLimit, isActive } = req.body;
      const updatedCustomer = await prisma.customer.update({
        where: { id: customerId },
        data: {
          name,
          phone,
          address,
          area,
          creditLimit: creditLimit !== undefined ? Number(creditLimit) : undefined,
          isActive
        }
      });
      return sendSuccess(res, updatedCustomer);
    } catch (error) {
      console.error("[PUT /api/customers/[id]]", error);
      return sendError(res, 500, "SERVER_ERROR", "Failed to update customer.");
    }
  }

  // DELETE: Remove a customer
  if (req.method === "DELETE") {
    try {
      await prisma.customer.delete({ where: { id: customerId } });
      return sendSuccess(res, null, 204);
    } catch (error) {
      console.error("[DELETE /api/customers/[id]]", error);
      return sendError(res, 500, "SERVER_ERROR", "Failed to delete customer.");
    }
  }

  return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed");
}

export default requireAuth(requireRole("ADMIN", "MANAGER", "SALESMAN")(handler));