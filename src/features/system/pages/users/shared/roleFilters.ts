// src/features/system/pages/users/shared/roleFilters.ts
import type { User } from "../../../../../api/users";

/** Staff = school employees (teaching + non-teaching), not students/parents/platform */
export const STAFF_ROLE_NAMES = new Set([
  "Principal",
  "Deputy Principal",
  "HOD",
  "Teacher",
  "Bursar",
  "Matron",
]);

/** Options for Staff role sub-filter UI */
export const STAFF_ROLE_OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "All staff roles" },
  { value: "Principal", label: "Principals" },
  { value: "Deputy Principal", label: "Deputy Principals" },
  { value: "HOD", label: "Heads of Department" },
  { value: "Teacher", label: "Teachers" },
  { value: "Bursar", label: "Bursars" },
  { value: "Matron", label: "Matrons" },
];

export const STUDENT_ROLE_NAMES = new Set(["Student"]);
export const PARENT_ROLE_NAMES = new Set(["Parent"]);

export type UserCategory = "all" | "staff" | "students" | "parents";

function activeRoleNames(user: User): string[] {
  return (user.roles ?? []).filter((r) => r.is_active).map((r) => r.role_name);
}

export function matchesCategory(user: User, category: UserCategory): boolean {
  if (category === "all") return true;
  const names = activeRoleNames(user);
  if (category === "staff") {
    return names.some((n) => STAFF_ROLE_NAMES.has(n));
  }
  if (category === "students") {
    return names.some((n) => STUDENT_ROLE_NAMES.has(n));
  }
  if (category === "parents") {
    return names.some((n) => PARENT_ROLE_NAMES.has(n));
  }
  return true;
}

/** Staff tab: optional specific role within staff */
export function matchesStaffRole(user: User, roleFilter: string): boolean {
  if (!roleFilter) return matchesCategory(user, "staff");
  return (user.roles ?? []).some(
    (r) => r.is_active && r.role_name === roleFilter,
  );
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
