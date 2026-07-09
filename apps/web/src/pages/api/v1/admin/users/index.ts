import type { NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { requireAuth, requireRole, sendSuccess, sendError, type AuthenticatedRequest } from "@/core/lib/rbac";
import bcrypt from "bcrypt";
import { Role } from "@prisma/client";

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method === "GET") {
    try {
      const users = await prisma.user.findMany({
        orderBy: { createdAt: "desc" },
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
      return sendSuccess(res, users);
    } catch (err: any) {
      console.error("[get-users]", err);
      return sendError(res, 500, "SERVER_ERROR", "Failed to fetch users.");
    }
  }

  if (req.method === "POST") {
    try {
      const { name, email, username, phone, role, password } = req.body;
      
      // email is mapped to username
      const loginIdentifier = (username || email || "").trim();

      if (!name || !loginIdentifier || !role || !password) {
        return sendError(res, 422, "VALIDATION_ERROR", "Name, username/email, role and password are required.");
      }

      if (password.length < 8) {
        return sendError(res, 422, "VALIDATION_ERROR", "Password must be at least 8 characters.");
      }

      // Validate role - disallow ADMIN creation
      if (role === "ADMIN") {
        return sendError(res, 403, "FORBIDDEN", "Creating admin accounts is not allowed.");
      }

      if (!Object.values(Role).includes(role as Role)) {
        return sendError(res, 422, "VALIDATION_ERROR", "Invalid role selected.");
      }

      // Check if username/email already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: loginIdentifier.toLowerCase() },
      });
      if (existingUser) {
        return sendError(res, 409, "ALREADY_EXISTS", "A user with this username/email already exists.");
      }

      const passwordHash = await bcrypt.hash(password, 10);

      const newUser = await prisma.user.create({
        data: {
          name,
          email: loginIdentifier.toLowerCase(),
          phone: phone || null,
          role: role as Role,
          passwordHash,
          isActive: true,
        },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
      });

      // Log audit entry
      await prisma.auditLog.create({
        data: {
          userId: req.user!.userId,
          action: "USER_CREATED",
          entityType: "User",
          entityId: newUser.id,
          meta: { email: newUser.email, role: newUser.role },
        },
      }).catch((err) => console.error("Audit log failed for user creation:", err));

      return sendSuccess(res, { ...newUser, username: newUser.email }, 201);
    } catch (err: any) {
      console.error("[create-user]", err);
      return sendError(res, 500, "SERVER_ERROR", "Failed to create user.");
    }
  }

  return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
}

// Wrap with Authentication and Admin Authorization Guards
export default requireAuth(requireRole("ADMIN")(handler));
