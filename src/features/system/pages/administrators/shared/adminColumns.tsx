// src/features/system/pages/administrators/shared/adminColumns.tsx
import { LockClosedIcon, LockOpenIcon } from "@heroicons/react/24/outline";
import { Badge, Button, type Column } from "../../../../../components/ui";
import type { User } from "../../../../../api/users";
import {
  primaryRoleName,
  schoolNameOf,
  managedCountiesOf,
} from "./adminRoleFilters";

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

type ColumnMode = "system" | "regional" | "principals";

interface BuildColumnsOpts {
  mode: ColumnMode;
  actionId: string | null;
  onLockToggle: (user: User) => void;
}

export function buildAdminColumns({
  mode,
  actionId,
  onLockToggle,
}: BuildColumnsOpts): Column<User>[] {
  const cols: Column<User>[] = [
    {
      key: "user",
      header: "Administrator",
      cell: (u) => (
        <div className="flex items-center gap-3">
          {u.profile_picture ? (
            <img
              src={u.profile_picture}
              alt=""
              className="h-9 w-9 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white">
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

  if (mode === "system") {
    cols.push({
      key: "role",
      header: "Role",
      cell: (u) => (
        <span className="text-sm text-slate-800 dark:text-slate-200">
          {primaryRoleName(u)}
        </span>
      ),
    });
  }

  if (mode === "regional") {
    cols.push({
      key: "counties",
      header: "Managed counties",
      cell: (u) => {
        const counties = managedCountiesOf(u);
        if (!counties.length) {
          return <span className="text-sm text-slate-400">—</span>;
        }
        return (
          <div className="flex max-w-55 flex-wrap gap-1">
            {counties.slice(0, 3).map((c) => (
              <Badge key={c} variant="info">
                {c}
              </Badge>
            ))}
            {counties.length > 3 && (
              <Badge variant="neutral">+{counties.length - 3}</Badge>
            )}
          </div>
        );
      },
    });
  }

  if (mode === "principals") {
    cols.push({
      key: "school",
      header: "School",
      cell: (u) => (
        <div>
          <p className="text-sm text-slate-800 dark:text-slate-200">
            {schoolNameOf(u) || "—"}
          </p>
          <p className="text-xs text-slate-500">{primaryRoleName(u)}</p>
        </div>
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
