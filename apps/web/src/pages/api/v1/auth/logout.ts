import type { NextApiResponse } from "next";
import { requireAuth, sendSuccess, sendError } from "@/core/lib/rbac";
import type { AuthenticatedRequest } from "@/core/lib/rbac";
import { prisma } from "@/lib/prisma";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return sendError(res, 405, "METHOD_NOT_ALLOWED", "Only POST is allowed.");
  }

  try {
    // Try to create the audit log, but don't crash if the ID is missing/ghosted
    const userId = req.user?.userId;
    if (userId) {
       await prisma.auditLog.create({
         data: {
           userId: userId,
           action: "USER_LOGOUT",
           entityType: "System",
           entityId: "none",
         }
       }).catch(() => console.log("Skipped ghost audit log."));
    }
    
    return sendSuccess(res, { message: "Logged out successfully" });
  } catch (err: any) {
    return sendError(res, 500, "SERVER_ERROR", "Failed to logout safely.");
  }
}

export default requireAuth(handler);
