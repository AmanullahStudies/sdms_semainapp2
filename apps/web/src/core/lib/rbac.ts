import type { NextApiRequest, NextApiResponse, NextApiHandler } from "next";
import jwt from "jsonwebtoken";

export type Role = "ADMIN" | "MANAGER" | "SALESMAN" | "WAREHOUSE" | "DELIVERY";

export interface JWTPayload {
  userId: string;
  role: Role;
  email: string;
  iat?: number;
  exp?: number;
}

export interface AuthenticatedRequest extends NextApiRequest {
  user?: JWTPayload;
}

export type AuthenticatedHandler = (
  req: AuthenticatedRequest,
  res: NextApiResponse
) => Promise<void> | void;

const JWT_SECRET = process.env.JWT_SECRET || "fallback-dev-secret-change-in-prod";

export function sendError(res: NextApiResponse, status: number, code: string, message: string) {
  return res.status(status).json({ success: false, error: { code, message } });
}

export function sendSuccess(res: NextApiResponse, data: unknown, status = 200) {
  return res.status(status).json({ success: true, data });
}

export function signToken(payload: Omit<JWTPayload, "iat" | "exp">): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch {
    return null;
  }
}

export function isTokenExpiredError(token: string): boolean {
  try {
    jwt.verify(token, JWT_SECRET);
    return false;
  } catch (err) {
    return (err as jwt.JsonWebTokenError).name === "TokenExpiredError";
  }
}

export function requireAuth(handler: AuthenticatedHandler): NextApiHandler {
  return async (req: AuthenticatedRequest, res: NextApiResponse) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return sendError(res, 401, "UNAUTHORIZED", "Authentication token is missing.");
    }
    const token = authHeader.split(" ")[1];
    if (isTokenExpiredError(token)) {
      return sendError(res, 401, "TOKEN_EXPIRED", "Your session has expired. Please log in again.");
    }
    const payload = verifyToken(token);
    if (!payload) {
      return sendError(res, 401, "UNAUTHORIZED", "Invalid authentication token.");
    }
    req.user = payload;
    return handler(req, res);
  };
}

export function requireRole(...roles: Role[]) {
  return function (handler: AuthenticatedHandler): AuthenticatedHandler {
    return async (req: AuthenticatedRequest, res: NextApiResponse) => {
      const user = req.user;
      if (!user) return sendError(res, 401, "UNAUTHORIZED", "Not authenticated.");
      if (!roles.includes(user.role)) {
        return sendError(res, 403, "FORBIDDEN", `Access denied. Required role: ${roles.join(" or ")}.`);
      }
      return handler(req, res);
    };
  };
}

export function hasRole(userRole: Role, allowedRoles: Role[]): boolean {
  return allowedRoles.includes(userRole);
}
