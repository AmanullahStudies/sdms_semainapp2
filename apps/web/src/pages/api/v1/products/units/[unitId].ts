// ─────────────────────────────────────────────────────────────────
// PATCH /api/v1/products/units/:unitId — update a specific unit
//
// Access: ADMIN & MANAGER only
// Author: Ahsan (M3 — Product & Inventory Module)
// ─────────────────────────────────────────────────────────────────

import type { NextApiResponse } from "next";
import {
  requireAuth,
  requireRole,
  sendSuccess,
  sendError,
  type AuthenticatedRequest,
} from "@/core/lib/rbac";
import { prisma } from "@/lib/prisma";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  const { unitId } = req.query;
  if (typeof unitId !== "string") {
    return sendError(res, 400, "VALIDATION_ERROR", "Invalid unit ID.");
  }

  if (req.method !== "PATCH") {
    return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
  }

  try {
    const unit = await prisma.productUnit.findUnique({ where: { id: unitId } });
    if (!unit) return sendError(res, 404, "NOT_FOUND", "Unit not found.");

    // Cannot change unitType or baseRatio of BASE unit
    if (unit.unitType === "BASE" && req.body.baseRatio && Number(req.body.baseRatio) !== 1) {
      return sendError(res, 422, "VALIDATION_ERROR", "Cannot change baseRatio of BASE unit.");
    }

    const { unitName, salePrice, costPrice, isDefault } = req.body;

    const updated = await prisma.productUnit.update({
      where: { id: unitId },
      data: {
        ...(unitName !== undefined && { unitName }),
        ...(salePrice !== undefined && { salePrice: Number(salePrice) }),
        ...(costPrice !== undefined && { costPrice: Number(costPrice) }),
        ...(isDefault !== undefined && { isDefault }),
      },
    });

    return sendSuccess(res, { ...updated, salePrice: Number(updated.salePrice), costPrice: Number(updated.costPrice) });
  } catch (err: unknown) {
    console.error("[PATCH /api/v1/products/units/:unitId]", err);
    return sendError(res, 500, "SERVER_ERROR", "Failed to update unit.");
  }
}

export default requireAuth(requireRole("ADMIN", "MANAGER")(handler));
