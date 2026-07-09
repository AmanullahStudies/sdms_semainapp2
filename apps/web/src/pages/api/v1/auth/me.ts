/**
 * apps/web/src/pages/api/v1/auth/me.ts
 *
 * GET /api/v1/auth/me
 * Protected — returns the current user's profile from DB.
 */

import type { NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { requireAuth, sendSuccess, sendError, type AuthenticatedRequest } from "@/core/lib/rbac";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return sendError(res, 405, "METHOD_NOT_ALLOWED", "Only GET is allowed.");
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
      // passwordHash is intentionally excluded
    },
  });

  if (!user) {
    return sendError(res, 404, "NOT_FOUND", "User not found.");
  }

  return sendSuccess(res, user);
}

export default requireAuth(handler);
