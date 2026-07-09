import type { NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { requireAuth, requireRole, sendSuccess, sendError, type AuthenticatedRequest } from "@/core/lib/rbac";
import bcrypt from "bcrypt";
import { Role } from "@prisma/client";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (typeof id !== "string") {
    return sendError(res, 400, "BAD_REQUEST", "Invalid user ID.");
  }

  // GET User Detail
  if (req.method === "GET") {
    try {
      const user = await prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      if (!user) {
        return sendError(res, 404, "NOT_FOUND", "User not found.");
      }

      return sendSuccess(res, { ...user, username: user.email });
    } catch (err: any) {
      console.error("[get-user-detail]", err);
      return sendError(res, 500, "SERVER_ERROR", "Failed to fetch user details.");
    }
  }

  // PATCH (Edit User / Deactivate / Reset Password)
  if (req.method === "PATCH" || req.method === "PUT") {
    try {
      const { name, email, username, phone, role, isActive, password } = req.body;
      
      const newLoginIdentifier = (username !== undefined ? username : email);

      // Find user first
      const existingUser = await prisma.user.findUnique({
        where: { id },
      });

      if (!existingUser) {
        return sendError(res, 404, "NOT_FOUND", "User not found.");
      }

      const updateData: any = {};

      if (name !== undefined) updateData.name = name;
      if (phone !== undefined) updateData.phone = phone || null;
      if (isActive !== undefined) updateData.isActive = isActive;

      if (newLoginIdentifier !== undefined && newLoginIdentifier.toLowerCase() !== existingUser.email) {
        // Verify username/email doesn't conflict with another user
        const emailCheck = await prisma.user.findUnique({
          where: { email: newLoginIdentifier.toLowerCase() },
        });
        if (emailCheck) {
          return sendError(res, 409, "ALREADY_EXISTS", "A user with this username/email already exists.");
        }
        updateData.email = newLoginIdentifier.toLowerCase();
      }

      if (role !== undefined) {
        if (role === "ADMIN") {
          return sendError(res, 403, "FORBIDDEN", "Changing role to Admin is not allowed.");
        }
        if (!Object.values(Role).includes(role as Role)) {
          return sendError(res, 422, "VALIDATION_ERROR", "Invalid role selected.");
        }
        updateData.role = role as Role;
      }

      if (password !== undefined && password !== "") {
        if (password.length < 8) {
          return sendError(res, 422, "VALIDATION_ERROR", "Password must be at least 8 characters.");
        }
        updateData.passwordHash = await bcrypt.hash(password, 10);
      }

      const updatedUser = await prisma.user.update({
        where: { id },
        data: updateData,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      // Log audit entry
      await prisma.auditLog.create({
        data: {
          userId: req.user!.userId,
          action: "USER_UPDATED",
          entityType: "User",
          entityId: updatedUser.id,
          meta: { 
            email: updatedUser.email, 
            role: updatedUser.role,
            deactivated: isActive === false && existingUser.isActive === true,
            reactivated: isActive === true && existingUser.isActive === false,
          },
        },
      }).catch((err) => console.error("Audit log failed for user update:", err));

      return sendSuccess(res, { ...updatedUser, username: updatedUser.email });
    } catch (err: any) {
      console.error("[update-user]", err);
      return sendError(res, 500, "SERVER_ERROR", "Failed to update user.");
    }
  }

  return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
}

// Wrap with Authentication and Admin Authorization Guards
export default requireAuth(requireRole("ADMIN")(handler));
