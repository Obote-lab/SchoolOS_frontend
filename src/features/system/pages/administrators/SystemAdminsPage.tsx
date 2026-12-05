// src/features/system/pages/administrators/SystemAdminsPage.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheckIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";
import {
  PageHeader,
  Button,
  Input,
  Select,
  DataTable,
  useToast,
} from "../../../../components/ui";
import usersAPI, { type User } from "../../../../api/users";
import { normalizeError } from "../../../../api/client";
import { useAdminsList } from "./shared/useAdminsList";
import { buildAdminColumns } from "./shared/adminColumns";

export default function SystemAdminsPage() {
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();
  const [actionId, setActionId] = useState<string | null>(null);

  const {
    users,
    loading,
    error,
    search,
    setSearch,
    status,
    setStatus,
    refetch,
  } = useAdminsList({ category: "system" });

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
    mode: "system",
    actionId,
    onLockToggle: handleLockToggle,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="System admins"
        description="Platform-level administrators (System Root, Platform Admin)."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            className="pl-9"
            placeholder="Search system admins…"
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
        {(search || status) && (
          <Button
            variant="ghost"
            onClick={() => {
              setSearch("");
              setStatus("");
            }}
          >
            Clear
          </Button>
        )}
      </div>

      <DataTable
        columns={columns}
        data={users}
        rowKey={(u) => u.id}
        onRowClick={(u) => navigate(`/system/users/${u.id}`)}
        loading={loading}
        error={error}
        emptyTitle="No system admins"
        emptyDescription="System Root and Platform Admin accounts will appear here."
        emptyIcon={<ShieldCheckIcon className="h-6 w-6" />}
      />
    </div>
  );
}
