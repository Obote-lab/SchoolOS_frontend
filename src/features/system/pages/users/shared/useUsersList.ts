// src/features/system/pages/users/shared/useUsersList.ts
import { useCallback, useEffect, useState } from "react";
import usersAPI, { type User } from "../../../../../api/users";
import { normalizeError } from "../../../../../api/client";
import {
  matchesCategory,
  matchesStaffRole,
  type UserCategory,
} from "./roleFilters";

export type StatusFilter = "" | "active" | "inactive" | "locked";

interface Options {
  category: UserCategory;
  /** Optional backend role hint when API supports it */
  roleParam?: string;
  /** Staff-only: filter to one role name e.g. "Teacher" */
  staffRole?: string;
}

export function useUsersList({ category, roleParam, staffRole = "" }: Options) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("");

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: {
        search?: string;
        is_active?: boolean;
        role?: string;
        page_size?: number;
      } = { page_size: 300 };

      if (search.trim()) params.search = search.trim();
      if (status === "active") params.is_active = true;
      if (status === "inactive") params.is_active = false;

      // Prefer specific staff role for API when set
      const apiRole = staffRole || roleParam;
      if (apiRole) params.role = apiRole;

      const { data } =
        apiRole || search.trim()
          ? await usersAPI.search({
              query: search.trim() || undefined,
              role: apiRole,
              is_active:
                status === "active"
                  ? true
                  : status === "inactive"
                    ? false
                    : undefined,
            })
          : await usersAPI.list(params);

      let rows = Array.isArray(data) ? data : (data.results ?? []);

      if (category === "staff") {
        rows = rows.filter((u) => matchesStaffRole(u, staffRole));
      } else {
        rows = rows.filter((u) => matchesCategory(u, category));
      }

      if (status === "locked") {
        rows = rows.filter((u) => u.is_locked);
      }

      setUsers(rows);
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [category, roleParam, staffRole, search, status]);

  useEffect(() => {
    void fetchUsers();
  }, []); // initial

  useEffect(() => {
    const t = setTimeout(() => void fetchUsers(), 350);
    return () => clearTimeout(t);
  }, [search, status, category, roleParam, staffRole]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    users,
    loading,
    error,
    search,
    setSearch,
    status,
    setStatus,
    refetch: fetchUsers,
  };
}
