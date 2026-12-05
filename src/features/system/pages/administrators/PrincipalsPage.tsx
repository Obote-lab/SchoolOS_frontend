// src/features/system/pages/administrators/PrincipalsPage.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BuildingLibraryIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";
import {
  PageHeader,
  Button,
  Input,
  Select,
  DataTable,
  useToast,
  Badge,
} from "../../../../components/ui";
import usersAPI, { type User } from "../../../../api/users";
import { normalizeError } from "../../../../api/client";
import { useAdminsList } from "./shared/useAdminsList";
import { buildAdminColumns } from "./shared/adminColumns";
import { cn } from "../../../../lib/cn";
import { useBrandingOptional } from "../../../../context/BrandingContext";

type PrincipalFilter = "" | "Principal" | "Deputy Principal";

const PRINCIPAL_CHIPS: { value: PrincipalFilter; label: string }[] = [
  { value: "", label: "All principals" },
  { value: "Principal", label: "Principals" },
  { value: "Deputy Principal", label: "Deputy principals" },
];

export default function PrincipalsPage() {
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();
  const primary = useBrandingOptional()?.primary ?? "#0B5FFF";
  const [actionId, setActionId] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState<PrincipalFilter>("");

  const {
    users,
    loading,
    error,
    search,
    setSearch,
    status,
    setStatus,
    refetch,
  } = useAdminsList({
    category: "principals",
    roleParam: roleFilter || undefined,
  });

  // Extra client filter when roleParam is empty so both Principal + Deputy show
  const filtered =
    roleFilter === ""
      ? users
      : users.filter((u) =>
          (u.roles ?? []).some(
            (r) => r.is_active && r.role_name === roleFilter,
          ),
        );

  async function handleLockToggle(user: User) {
    setActionId(user.id);
    try {
      if (user.is_locked) {
        await usersAPI.unlock(user.id);
        success(`${user.full_name || user.login_id} unlocked`);
      } else {
        await usersAPI.lock(user.id, { hours: 24 });
        success(`${user.full_name || user.login_id} locked for 24h`);
      }
      await refetch();
    } catch (err) {
      toastError(normalizeError(err).message);
    } finally {
      setActionId(null);
    }
  }

  const columns = buildAdminColumns({
    mode: "principals",
    actionId,
    onLockToggle: handleLockToggle,
  });

  const hasFilters = Boolean(search || status || roleFilter);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Principals"
        description="School heads and deputy principals across the platform."
      />

      {/* Role chips */}
      <div className="flex flex-wrap gap-2">
        {PRINCIPAL_CHIPS.map((opt) => {
          const active = roleFilter === opt.value;
          return (
            <button
              key={opt.value || "all"}
              type="button"
              onClick={() => setRoleFilter(opt.value)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition",
                active
                  ? "border-transparent text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800",
              )}
              style={active ? { backgroundColor: primary } : undefined}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            className="pl-9"
            placeholder="Search principals…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="w-full sm:w-44">
          <Select
            options={[
              { value: "", label: "All statuses" },
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
              { value: "locked", label: "Locked" },
            ]}
            value={status}
            onChange={(e) => setStatus(e.target.value as typeof status)}
          />
        </div>
        {hasFilters && (
          <Button
            variant="ghost"
            onClick={() => {
              setSearch("");
              setStatus("");
              setRoleFilter("");
            }}
          >
            Clear
          </Button>
        )}
      </div>

      {roleFilter && (
        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
          <span>Showing</span>
          <Badge variant="info">{roleFilter}s</Badge>
          <span className="text-slate-400">·</span>
          <span>
            {loading
              ? "…"
              : `${filtered.length} result${filtered.length === 1 ? "" : "s"}`}
          </span>
        </div>
      )}

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(u) => u.id}
        onRowClick={(u) => navigate(`/system/users/${u.id}`)}
        loading={loading}
        error={error}
        emptyTitle="No principals found"
        emptyDescription="Principals are created when schools are onboarded."
        emptyIcon={<BuildingLibraryIcon className="h-6 w-6" />}
      />
    </div>
  );
}
