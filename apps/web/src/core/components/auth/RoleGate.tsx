/**
 * apps/web/src/core/components/auth/RoleGate.tsx
 *
 * Re-exports RoleGate from rbac.ts so components can import it from
 * @/core/components/auth/RoleGate — a cleaner import path for UI files.
 *
 * Usage:
 *   import { RoleGate } from "@/core/components/auth/RoleGate";
 *
 *   <RoleGate allowedRoles={["ADMIN", "MANAGER"]}>
 *     <ApproveButton />
 *   </RoleGate>
 */

export { RoleGate } from "@/core/lib/auth";
