import React, { useContext, useEffect, useState, createContext, useCallback } from "react";
import { useRouter } from "next/router";
import type { Role, JWTPayload } from "./rbac";

const TOKEN_STORAGE_KEY = "sdms_token";

function decodeToken(token: string): JWTPayload | null {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));
    if (payload.exp && payload.exp * 1000 < Date.now()) return null;
    return payload as JWTPayload;
  } catch {
    return null;
  }
}

interface AuthContextValue {
  user: JWTPayload | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

// @ts-ignore
const AuthContext = createContext<AuthContextValue>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<JWTPayload | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const stored = typeof window !== "undefined" ? localStorage.getItem(TOKEN_STORAGE_KEY) : null;
    if (stored) {
      const payload = decodeToken(stored);
      if (payload) {
        setUser(payload);
        setToken(stored);
      } else {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch("/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error?.message || "Login failed.");

    const { token: newToken, user: userData } = data.data;
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    const payload = decodeToken(newToken);
    setToken(newToken);
    setUser(payload);

    const roleRedirectMap: Record<Role, string> = {
      ADMIN: "/admin/dashboard",
      MANAGER: "/manager/dashboard",
      SALESMAN: "/salesman/dashboard",
      WAREHOUSE: "/salesman/dashboard",
      DELIVERY: "/salesman/dashboard",
    };
    router.push(roleRedirectMap[userData.role as Role] || "/");
  }, [router]);

  const logout = useCallback(() => {
    if (token) {
      fetch("/api/v1/auth/logout", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
    setToken(null);
    router.push("/login");
  }, [token, router]);

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}

export function withRoleGuard<P extends object>(
  Component: React.ComponentType<P>,
  allowedRoles: Role[],
  redirectTo = "/unauthorized"
): React.ComponentType<P> {
  function GuardedComponent(props: P) {
    const { user, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
      if (isLoading) return;
      if (!user) { router.replace("/login"); return; }
      if (!allowedRoles.includes(user.role)) router.replace(redirectTo);
    }, [user, isLoading, router]);

    if (isLoading || !user || !allowedRoles.includes(user.role)) return null;
    return <Component {...props} />;
  }

  GuardedComponent.displayName = `withRoleGuard(${Component.displayName || Component.name})`;
  return GuardedComponent;
}

interface RoleGateProps {
  allowedRoles: Role[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function RoleGate({ allowedRoles, children, fallback = null }: RoleGateProps) {
  const { user } = useAuth();
  if (!user || !allowedRoles.includes(user.role)) return <>{fallback}</>;
  return <>{children}</>;
}

export function getAuthHeader(): Record<string, string> {
  const token = typeof window !== "undefined" ? localStorage.getItem(TOKEN_STORAGE_KEY) : null;
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}
