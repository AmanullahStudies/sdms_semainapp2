// ─────────────────────────────────────────────────────────────────
// POST  /api/v1/products/:id/units  — add a unit to a product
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
  const { id } = req.query;
  if (typeof id !== "string") {
    return sendError(res, 400, "VALIDATION_ERROR", "Invalid product ID.");
  }
  if (req.method !== "POST") {
    return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
  }
  try {
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) return sendError(res, 404, "NOT_FOUND", "Product not found.");

    const { unitName, unitType, baseRatio, salePrice, costPrice, isDefault } = req.body;
    if (!unitName || !unitType || baseRatio == null || salePrice == null || costPrice == null) {
      return sendError(res, 422, "VALIDATION_ERROR", "unitName, unitType, baseRatio, salePrice, costPrice are required.");
    }
    if (!["BASE", "SECONDARY", "PRIMARY"].includes(unitType)) {
      return sendError(res, 422, "VALIDATION_ERROR", "unitType must be BASE, SECONDARY, or PRIMARY.");
    }
    if (unitType === "BASE" && Number(baseRatio) !== 1) {
      return sendError(res, 422, "VALIDATION_ERROR", "BASE unit must have baseRatio = 1.");
    }
    const existing = await prisma.productUnit.findFirst({ where: { productId: id, unitType } });
    if (existing) {
      return sendError(res, 409, "CONFLICT", `Product already has a ${unitType} unit.`);
    }
    const unit = await prisma.productUnit.create({
      data: {
        productId: id,
        unitName,
        unitType,
        baseRatio: Number(baseRatio),
        salePrice: Number(salePrice),
        costPrice: Number(costPrice),
        isDefault: isDefault ?? false,
      },
    });
    return sendSuccess(res, unit, 201);
  } catch (err: unknown) {
    console.error("[POST /api/v1/products/:id/units]", err);
    return sendError(res, 500, "SERVER_ERROR", "Failed to add unit.");
  }
}

export default requireAuth(requireRole("ADMIN", "MANAGER")(handler));
