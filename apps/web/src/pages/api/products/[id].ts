import type { NextApiResponse } from "next";
import { requireAuth, requireRole, sendSuccess, sendError } from "@/core/lib/rbac";
import type { AuthenticatedRequest } from "@/core/lib/rbac";
import { prisma } from "@/lib/prisma";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  const productId = req.query.id as string;

  if (!productId) {
    return sendError(res, 400, "BAD_REQUEST", "Product ID is required");
  }

  // GET: Fetch single product details
  if (req.method === "GET") {
    try {
      const product = await prisma.product.findUnique({
        where: { id: productId },
        include: { units: true }
      });
      if (!product) return sendError(res, 404, "NOT_FOUND", "Product not found");
      return sendSuccess(res, product);
    } catch (error) {
      console.error("[GET /api/products/[id]]", error);
      return sendError(res, 500, "SERVER_ERROR", "Failed to fetch product.");
    }
  }

  // PUT: Update product details
  if (req.method === "PUT") {
    if (req.user!.role === "SALESMAN") {
      return sendError(res, 403, "FORBIDDEN", "Salesmen cannot update products.");
    }
    try {
      const { name, sku, description, isActive, taxPercent } = req.body;
      
      const updatePayload = {
        name,
        sku,
        description,
        isActive,
        taxPercent: taxPercent !== undefined ? Number(taxPercent) : undefined
      };

      const updatedProduct = await prisma.product.update({
        where: { id: productId },
        data: updatePayload
      });
      return sendSuccess(res, updatedProduct);
    } catch (error) {
      console.error("[PUT /api/products/[id]]", error);
      return sendError(res, 500, "SERVER_ERROR", "Failed to update product.");
    }
  }

  // DELETE: Remove a product
  if (req.method === "DELETE") {
    if (req.user!.role === "SALESMAN") {
      return sendError(res, 403, "FORBIDDEN", "Salesmen cannot delete products.");
    }
    try {
      await prisma.product.delete({ where: { id: productId } });
      return sendSuccess(res, null, 204);
    } catch (error) {
      console.error("[DELETE /api/products/[id]]", error);
      return sendError(res, 500, "SERVER_ERROR", "Cannot delete product.");
    }
  }

  return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed");
}

export default requireAuth(requireRole("ADMIN", "MANAGER", "SALESMAN")(handler));