import type { NextApiResponse } from "next";
import { requireAuth, requireRole, sendSuccess, sendError } from "@/core/lib/rbac";
import type { AuthenticatedRequest } from "@/core/lib/rbac";
import { prisma } from "@/lib/prisma";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  const targetUserId = req.query.id as string;

  if (!targetUserId) {
    return sendError(res, 400, "BAD_REQUEST", "User ID is required");
  }

  // GET: Fetch a single user
  if (req.method === "GET") {
    try {
      const user = await prisma.user.findUnique({
        where: { id: targetUserId },
        select: { id: true, name: true, email: true, phone: true, role: true, isActive: true }
      });
      if (!user) return sendError(res, 404, "NOT_FOUND", "User not found");
      return sendSuccess(res, user);
    } catch (error) {
      console.error("[GET /api/users/[id]]", error);
      return sendError(res, 500, "SERVER_ERROR", "Failed to fetch user");
    }
  }

  // PUT: Update a user's role or status
  if (req.method === "PUT") {
    try {
      const { name, phone, role, isActive } = req.body;
      
      // Prevent users from demoting/deactivating themselves
      // (req.user as any).id use kiya taake JWT type error na aaye
      if ((req.user as any).id === targetUserId && (role || isActive === false)) {
        return sendError(res, 403, "FORBIDDEN", "Cannot modify your own role or active status");
      }

      const updatedUser = await prisma.user.update({
        where: { id: targetUserId },
        data: { name, phone, role, isActive },
        select: { id: true, name: true, email: true, role: true, isActive: true }
      });

      return sendSuccess(res, updatedUser);
    } catch (error) {
      console.error("[PUT /api/users/[id]]", error);
      return sendError(res, 500, "SERVER_ERROR", "Failed to update user");
    }
  }

  // DELETE: Remove a user
  if (req.method === "DELETE") {
    try {
      // (req.user as any).id use kiya taake JWT type error na aaye
      if ((req.user as any).id === targetUserId) {
        return sendError(res, 403, "FORBIDDEN", "Cannot delete your own account");
      }
      await prisma.user.delete({ where: { id: targetUserId } });
      return sendSuccess(res, null, 204);
    } catch (error) {
      console.error("[DELETE /api/users/[id]]", error);
      return sendError(res, 500, "SERVER_ERROR", "Cannot delete user. They might be linked to orders or logs.");
    }
  }

  return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed");
}

// Only ADMIN can manage users
export default requireAuth(requireRole("ADMIN")(handler));