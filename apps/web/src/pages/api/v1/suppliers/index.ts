import type { NextApiResponse } from "next";
import { requireAuth, requireRole, sendSuccess, sendError } from "@/core/lib/rbac";
import type { AuthenticatedRequest } from "@/core/lib/rbac";
import { prisma } from "@/lib/prisma";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method === "GET") {
    try {
      const suppliers = await prisma.supplier.findMany({
        where: { isActive: true },
        orderBy: { name: "asc" }
      });
      return sendSuccess(res, suppliers);
    } catch (err) {
      console.error("[GET /api/v1/suppliers]", err);
      return sendError(res, 500, "SERVER_ERROR", "Failed to fetch suppliers.");
    }
  }

  if (req.method === "POST") {
    try {
      const { name, contact } = req.body;
      if (!name) return sendError(res, 422, "VALIDATION_ERROR", "Supplier name is required.");

      const newSupplier = await prisma.supplier.create({
        data: { name, contact: contact || null }
      });
      return sendSuccess(res, newSupplier, 201);
    } catch (err) {
      console.error("[POST /api/v1/suppliers]", err);
      return sendError(res, 500, "SERVER_ERROR", "Failed to create supplier.");
    }
  }
  return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
}

export default requireAuth(requireRole("ADMIN", "MANAGER")(handler));