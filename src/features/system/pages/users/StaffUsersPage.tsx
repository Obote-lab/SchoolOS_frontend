// src/features/system/pages/users/StaffUsersPage.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AcademicCapIcon,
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
import { useUsersList } from "./shared/useUsersList";
import { buildUserColumns } from "./shared/userColumns";
import { STAFF_ROLE_OPTIONS } from "./shared/roleFilters";
import { cn } from "../../../../lib/cn";
import { useBrandingOptional } from "../../../../context/BrandingContext";

export default function StaffUsersPage() {
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();
  const primary = useBrandingOptional()?.primary ?? "#0B5FFF";
  const [actionId, setActionId] = useState<string | null>(null);
  const [staffRole, setStaffRole] = useState("");

  const {
    users,
    loading,
    error,
    search,
    setSearch,
    status,
    setStatus,
    refetch,
  } = useUsersList({ category: "staff", staffRole });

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

  const columns = buildUserColumns({
    actionId,
    onLockToggle: handleLockToggle,
    hideRoleColumn: false,
  });

  const hasFilters = Boolean(search || status || staffRole);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff"
        description="Principals, teachers, HODs, bursars, and other school employees."
      />

      {/* Role quick-filter chips */}
      <div className="flex flex-wrap gap-2">
        {STAFF_ROLE_OPTIONS.map((opt) => {
          const active = staffRole === opt.value;
          return (
            <button
              key={opt.value || "all"}
              type="button"
              onClick={() => setStaffRole(opt.value)}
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

      {/* Search + role select + status */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            className="pl-9"
            placeholder={
              staffRole
                ? `Search ${staffRole.toLowerCase()}s…`
                : "Search staff…"
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="w-full sm:w-52">
          <Select
            options={STAFF_ROLE_OPTIONS}
            value={staffRole}
            onChange={(e) => setStaffRole(e.target.value)}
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
              setStaffRole("");
            }}
          >
            Clear
          </Button>
        )}
      </div>

      {staffRole && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
          <span>Showing</span>
          <Badge variant="info">{staffRole}s</Badge>
          <span className="text-slate-400">·</span>
          <span>
            {loading
              ? "…"
              : `${users.length} result${users.length === 1 ? "" : "s"}`}
          </span>
        </div>
      )}

      <DataTable
        columns={columns}
        data={users}
        rowKey={(u) => u.id}
        onRowClick={(u) => navigate(`/system/users/${u.id}`)}
        loading={loading}
        error={error}
        emptyTitle={
          staffRole ? `No ${staffRole.toLowerCase()}s found` : "No staff found"
        }
        emptyDescription={
          staffRole
            ? `No users with the ${staffRole} role match your filters.`
            : "Staff appear here after schools assign Principals, Teachers, and support roles."
        }
        emptyIcon={<AcademicCapIcon className="h-6 w-6" />}
      />
    </div>
  );
}
