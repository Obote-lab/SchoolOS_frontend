// src/features/system/pages/users/shared/userColumns.tsx
import { LockClosedIcon, LockOpenIcon } from "@heroicons/react/24/outline";
import { Badge, Button, type Column } from "../../../../../components/ui";
import type { User } from "../../../../../api/users";
import { primaryRoleName, schoolNameOf } from "./roleFilters";

function formatDate(value?: string | null) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return value;
  }
}

interface BuildColumnsOpts {
  actionId: string | null;
  onLockToggle: (user: User) => void;
  /** Hide role column when the page is already role-scoped */
  hideRoleColumn?: boolean;
}

export function buildUserColumns({
  actionId,
  onLockToggle,
  hideRoleColumn = false,
}: BuildColumnsOpts): Column<User>[] {
  const cols: Column<User>[] = [
    {
      key: "user",
      header: "User",
      cell: (u) => (
        <div className="flex items-center gap-3">
          {u.profile_picture ? (
            <img
              src={u.profile_picture}
              alt=""
              className="h-9 w-9 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">
              {(u.first_name || u.login_id || "?").charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate font-medium text-slate-900 dark:text-white">
              {u.full_name || `${u.first_name} ${u.last_name}`.trim() || "—"}
            </p>
            <p className="truncate font-mono text-xs text-slate-500 dark:text-slate-400">
              {u.login_id}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "contact",
      header: "Contact",
      hideOnMobile: true,
      cell: (u) => (
        <div className="text-sm">
          <p className="text-slate-700 dark:text-slate-300">{u.email || "—"}</p>
          {u.phone && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {u.phone}
            </p>
          )}
        </div>
      ),
    },
  ];

  if (!hideRoleColumn) {
    cols.push({
      key: "role",
      header: "Role",
      cell: (u) => (
        <div>
          <p className="text-sm text-slate-800 dark:text-slate-200">
            {primaryRoleName(u)}
          </p>
          {schoolNameOf(u) && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {schoolNameOf(u)}
            </p>
          )}
        </div>
      ),
    });
  } else {
    cols.push({
      key: "school",
      header: "School",
      cell: (u) => (
        <span className="text-sm text-slate-700 dark:text-slate-300">
          {schoolNameOf(u) || "—"}
        </span>
      ),
    });
  }

  cols.push(
    {
      key: "status",
      header: "Status",
      cell: (u) => (
        <div className="flex flex-wrap gap-1.5">
          {u.is_locked ? (
            <Badge variant="danger" dot>
              Locked
            </Badge>
          ) : u.is_active ? (
            <Badge variant="success" dot>
              Active
            </Badge>
          ) : (
            <Badge variant="neutral" dot>
              Inactive
            </Badge>
          )}
          {!u.is_verified && <Badge variant="warning">Unverified</Badge>}
        </div>
      ),
    },
    {
      key: "joined",
      header: "Joined",
      hideOnMobile: true,
      cell: (u) => (
        <span className="text-sm text-slate-600 dark:text-slate-400">
          {formatDate(u.date_joined)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "",
      cell: (u) => (
        <div className="flex justify-end" onClick={(e) => e.stopPropagation()}>
          <Button
            variant="ghost"
            size="sm"
            loading={actionId === u.id}
            onClick={() => onLockToggle(u)}
            title={u.is_locked ? "Unlock account" : "Lock account"}
          >
            {u.is_locked ? (
              <>
                <LockOpenIcon className="h-4 w-4" />
                Unlock
              </>
            ) : (
              <>
                <LockClosedIcon className="h-4 w-4" />
                Lock
              </>
            )}
          </Button>
        </div>
      ),
    },
  );

  return cols;
}
