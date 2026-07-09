import type { NextApiResponse } from "next";
import { requireAuth, sendSuccess, sendError, type AuthenticatedRequest } from "@/core/lib/rbac";
import { prisma } from "@/lib/prisma";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== "GET") return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
  const threshold = parseInt(req.query.threshold as string) || 10;

  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: { stockTransactions: { select: { baseQtyChange: true } }, units: true },
  });

  const lowStock = products
    .map(p => ({
      id: p.id,
      name: p.name,
      sku: p.sku,
      currentStock: p.stockTransactions.reduce((s, tx) => s + tx.baseQtyChange, 0),
      baseUnit: p.units.find(u => u.unitType === "BASE")?.unitName || "unit",
    }))
    .filter(p => p.currentStock < threshold);

  return sendSuccess(res, lowStock);
}
export default requireAuth(handler);