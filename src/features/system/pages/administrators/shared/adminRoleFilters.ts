// src/features/system/pages/administrators/shared/adminRoleFilters.ts
import type { User } from "../../../../../api/users";

export const SYSTEM_ADMIN_ROLES = new Set([
  "System Root",
  "Platform Admin",
  "Super Admin",
]);

export const REGIONAL_ADMIN_ROLES = new Set(["Regional Admin"]);

export const PRINCIPAL_ROLES = new Set(["Principal", "Deputy Principal"]);

export type AdminCategory = "system" | "regional" | "principals";

export function activeRoleNames(user: User): string[] {
  return (user.roles ?? []).filter((r) => r.is_active).map((r) => r.role_name);
}

export function matchesAdminCategory(
  user: User,
  category: AdminCategory,
): boolean {
  const names = activeRoleNames(user);
  if (category === "system") {
    return names.some((n) => SYSTEM_ADMIN_ROLES.has(n));
  }
  if (category === "regional") {
    return names.some((n) => REGIONAL_ADMIN_ROLES.has(n));
  }
  if (category === "principals") {
    return names.some((n) => PRINCIPAL_ROLES.has(n));
  }
  return false;
}

export function primaryRoleName(user: User): string {
  const primary = user.roles?.find((r) => r.is_primary_role && r.is_active);
  if (primary) return primary.role_name;
  const any = user.roles?.find((r) => r.is_active);
  return any?.role_name || "—";
}

export function schoolNameOf(user: User): string | null {
  const withSchool = user.roles?.find((r) => r.school_name);
  return withSchool?.school_name ?? null;
}

/** Counties stored on Regional Admin role metadata */
export function managedCountiesOf(user: User): string[] {
  const regional = user.roles?.find(
    (r) => r.is_active && r.role_name === "Regional Admin",
  );
  const meta = regional?.metadata;
  if (!meta || typeof meta !== "object") return [];
  const list = (meta as { managed_counties?: unknown }).managed_counties;
  return Array.isArray(list) ? list.map(String) : [];
}
