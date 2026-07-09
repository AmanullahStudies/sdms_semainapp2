import type { NextApiResponse } from "next";
import { requireAuth, requireRole, sendSuccess, sendError } from "@/core/lib/rbac";
import type { AuthenticatedRequest } from "@/core/lib/rbac";
import { prisma } from "@/lib/prisma";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  // 🟢 GET: List all products (Yeh list page par show karega)
  if (req.method === "GET") {
    try {
      const products = await prisma.product.findMany({
        orderBy: { createdAt: "desc" },
        // @ts-ignore: Bypassing Next.js cache type issues
        include: { units: true, supplier: true }
      });
      return sendSuccess(res, products);
    } catch (error) {
      console.error("[GET /api/v1/products]", error);
      return sendError(res, 500, "SERVER_ERROR", "Failed to fetch products.");
    }
  }

  // 🟢 POST: Create a new product (Yeh aapke form se data layega)
  if (req.method === "POST") {
    try {
      const { name, sku, description, taxPercent, supplierId, units } = req.body;
      
      if (!name || !sku) {
        return sendError(res, 400, "BAD_REQUEST", "Name and SKU are required");
      }

      // @ts-ignore: Bypass for new schema fields
      const createPayload: any = {
        name,
        sku,
        description,
        taxPercent: taxPercent || 0,
        supplierId: supplierId || null,
        units: {
          create: units.map((u: any) => ({
            unitName: u.unitName,
            unitType: u.unitType,
            baseRatio: u.baseRatio,
            salePrice: u.salePrice,
            costPrice: u.costPrice,
            isDefault: u.isDefault || false
          }))
        }
      };

      const newProduct = await prisma.product.create({
        data: createPayload,
        // @ts-ignore
        include: { units: true, supplier: true }
      });

      return sendSuccess(res, newProduct, 201);
    } catch (error) {
      console.error("[POST /api/v1/products]", error);
      return sendError(res, 500, "SERVER_ERROR", "Failed to create product.");
    }
  }

  return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
}

export default requireAuth(requireRole("ADMIN", "MANAGER")(handler));