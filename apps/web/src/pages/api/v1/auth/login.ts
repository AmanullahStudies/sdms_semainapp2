import type { NextApiRequest, NextApiResponse } from "next";
import { signToken, sendSuccess, sendError } from "@/core/lib/rbac";
import { prisma } from "@/lib/prisma";
import { ensureDefaultUsers } from "@/lib/ensureDemoUsers";
import bcrypt from "bcrypt";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return sendError(res, 405, "METHOD_NOT_ALLOWED", "Only POST is allowed.");

  try {
    const { email, password } = req.body;

    if (!email || !password) return sendError(res, 422, "VALIDATION_ERROR", "Email and password are required.");

    await ensureDefaultUsers();

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      return sendError(res, 401, "UNAUTHORIZED", "Invalid email or password.");
    }

    if (!user.isActive) {
      return sendError(res, 401, "UNAUTHORIZED", "Your account is deactivated. Please contact an administrator.");
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return sendError(res, 401, "UNAUTHORIZED", "Invalid email or password.");
    }

    const token = signToken({ userId: user.id, role: user.role, email: user.email });

    // Create an audit log for successful login
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: "USER_LOGIN",
        entityType: "System",
        entityId: "none",
        meta: { email: user.email },
      },
    }).catch((err) => console.error("Failed to create audit log:", err));

    return sendSuccess(res, { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err: any) {
    console.error("[login]", err);
    return sendError(res, 500, "SERVER_ERROR", "Something went wrong.");
  }
}
