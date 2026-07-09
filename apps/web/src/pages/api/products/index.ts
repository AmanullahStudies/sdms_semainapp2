import type { NextApiResponse } from "next";
import { requireAuth, requireRole, sendSuccess, sendError } from "@/core/lib/rbac";
import type { AuthenticatedRequest } from "@/core/lib/rbac";
import { prisma } from "@/lib/prisma";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method === "GET") {
    try {
      const products = await prisma.product.findMany({
        include: {
          units: true,
          stockTransactions: {
            select: { baseQtyChange: true }
          }
        },
        orderBy: { name: "asc" }
      });

      // Calculate dynamic stock for each product
      const data = products.map(p => {
        const currentStockBase = p.stockTransactions.reduce((acc, tx) => acc + tx.baseQtyChange, 0);
        // Exclude the heavy stockTransactions array from the final payload
        const { stockTransactions, ...productData } = p; 
        return {
          ...productData,
          currentStockBase
        };
      });

      return sendSuccess(res, data);
    } catch (err) {
      console.error("[GET /api/products]", err);
      return sendError(res, 500, "SERVER_ERROR", "Failed to fetch products.");
    }
  }

  if (req.method === "POST") {
    // Only ADMIN and MANAGER can create products
    if (req.user!.role === "SALESMAN") {
      return sendError(res, 403, "FORBIDDEN", "Salesmen cannot create products.");
    }

    try {
      const { name, sku, description, taxPercent, baseUnitName, baseUnitSalePrice, baseUnitCostPrice } = req.body;
      
      if (!name || !sku || !baseUnitName || baseUnitSalePrice === undefined) {
        return sendError(res, 422, "VALIDATION_ERROR", "Name, SKU, Base Unit Name, and Base Price are required.");
      }

      const existingSku = await prisma.product.findUnique({ where: { sku } });
      if (existingSku) return sendError(res, 409, "CONFLICT", "Product with this SKU already exists.");

      // Transaction: Create Product AND its required BASE unit
      const result = await prisma.$transaction(async (tx) => {
        const newProduct = await tx.product.create({
          data: {
            name,
            sku,
            description,
            taxPercent: taxPercent || 0,
          }
        });

        await tx.productUnit.create({
          data: {
            productId: newProduct.id,
            unitName: baseUnitName,
            unitType: "BASE",
            baseRatio: 1, // BASE unit ratio is ALWAYS 1
            salePrice: baseUnitSalePrice,
            costPrice: baseUnitCostPrice || 0,
            isDefault: true
          }
        });

        return newProduct;
      });

      return sendSuccess(res, result, 201);
    } catch (err) {
      console.error("[POST /api/products]", err);
      return sendError(res, 500, "SERVER_ERROR", "Failed to create product.");
    }
  }

  return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
}

export default requireAuth(requireRole("ADMIN", "MANAGER", "SALESMAN")(handler));
