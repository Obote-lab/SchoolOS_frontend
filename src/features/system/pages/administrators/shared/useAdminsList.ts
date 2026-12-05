// src/features/system/pages/administrators/shared/useAdminsList.ts
import { useCallback, useEffect, useState } from "react";
import usersAPI, { type User } from "../../../../../api/users";
import { normalizeError } from "../../../../../api/client";
import { matchesAdminCategory, type AdminCategory } from "./adminRoleFilters";

export type StatusFilter = "" | "active" | "inactive" | "locked";

interface Options {
  category: AdminCategory;
  /** Backend role hint */
  roleParam?: string;
}

export function useAdminsList({ category, roleParam }: Options) {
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
      if (roleParam) params.role = roleParam;

      const { data } =
        roleParam || search.trim()
          ? await usersAPI.search({
              query: search.trim() || undefined,
              role: roleParam,
              is_active:
                status === "active"
                  ? true
                  : status === "inactive"
                    ? false
                    : undefined,
            })
          : await usersAPI.list(params);

      let rows = Array.isArray(data) ? data : (data.results ?? []);
      rows = rows.filter((u) => matchesAdminCategory(u, category));

      if (status === "locked") {
        rows = rows.filter((u) => u.is_locked);
      }

      setUsers(rows);
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [category, roleParam, search, status]);

  useEffect(() => {
    void fetchUsers();
  }, []); // initial

  useEffect(() => {
    const t = setTimeout(() => void fetchUsers(), 350);
    return () => clearTimeout(t);
  }, [search, status, category, roleParam]); // eslint-disable-line react-hooks/exhaustive-deps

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
