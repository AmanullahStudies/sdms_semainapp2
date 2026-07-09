import type { NextApiResponse } from "next";
import { requireAuth, requireRole, sendSuccess, sendError } from "@/core/lib/rbac";
import type { AuthenticatedRequest } from "@/core/lib/rbac";
import { prisma } from "@/lib/prisma";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== "PATCH") return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
  const { id } = req.query;

  try {
    // Force the status to REJECTED using raw SQL to bypass the User ID constraint
    await prisma.$executeRawUnsafe(`UPDATE "Payment" SET "status" = 'REJECTED', "verifiedAt" = NOW() WHERE "id" = '${id}';`);
    return sendSuccess(res, { message: "Rejected successfully." });
  } catch (err: any) {
    console.error("[REJECT ERROR]", err);
    return sendError(res, 500, "SERVER_ERROR", "Failed to force reject.");
  }
}
export default requireAuth(requireRole("ADMIN", "MANAGER")(handler));
