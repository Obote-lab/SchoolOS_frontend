// src/features/system/pages/administrators/RegionalAdminsPage.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapIcon,
  MagnifyingGlassIcon,
  PlusIcon,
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
import CreateRegionalAdminModal from "./CreateRegionalAdminModal";

export default function RegionalAdminsPage() {
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();
  const [actionId, setActionId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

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
    category: "regional",
    roleParam: "Regional Admin",
  });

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
    mode: "regional",
    actionId,
    onLockToggle: handleLockToggle,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Regional admins"
        description="County / multi-county administrators."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <PlusIcon className="h-4 w-4" />
            Add regional admin
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            className="pl-9"
            placeholder="Search regional admins…"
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
        emptyTitle="No regional admins"
        emptyDescription="Create a regional admin to manage one or more counties."
        emptyIcon={<MapIcon className="h-6 w-6" />}
      />

      <CreateRegionalAdminModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => {
          setCreateOpen(false);
          void refetch();
          success("Regional admin created");
        }}
        onError={(msg) => toastError(msg)}
      />
    </div>
  );
}
