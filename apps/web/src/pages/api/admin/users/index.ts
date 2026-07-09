import type { NextApiRequest, NextApiResponse } from "next";
import { sendSuccess, sendError } from "@/core/lib/rbac";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "POST") {
    const { name, email, role } = req.body;
    if (!name || !email || !role) return sendError(res, 422, "VALIDATION_ERROR", "Name, email and role are required.");
    return sendSuccess(res, { id: "mock-new-user", name, email, role, createdAt: new Date() }, 201);
  }
  return sendError(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
}
