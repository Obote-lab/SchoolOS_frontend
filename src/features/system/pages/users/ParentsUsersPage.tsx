// src/features/system/pages/users/ParentsUsersPage.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlusIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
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
import { useUsersList } from "./shared/useUsersList";
import { buildUserColumns } from "./shared/userColumns";

export default function ParentsUsersPage() {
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
  } = useUsersList({ category: "parents", roleParam: "Parent" });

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
    hideRoleColumn: true,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Parents / Guardians"
        description="Parent and guardian accounts linked to schools."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            className="pl-9"
            placeholder="Search parents…"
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
        emptyTitle="No parents found"
        emptyDescription="Parent accounts appear when guardians are registered against students."
        emptyIcon={<UserPlusIcon className="h-6 w-6" />}
      />
    </div>
  );
}
