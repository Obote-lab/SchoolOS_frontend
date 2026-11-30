import { BuildingLibraryIcon, PlusIcon } from "@heroicons/react/24/outline";

import { Button, DataTable, type Column } from "../../../../components/ui";

import {
  schoolTypeLabel,
  schoolCategoryLabel,
  type SchoolListItem,
} from "../../../../api/schools";

import SchoolStatusBadge from "./SchoolStatusBadge";

interface SchoolsTableProps {
  schools: SchoolListItem[];
  loading: boolean;
  error: string | null;
  onSchoolClick: (school: SchoolListItem) => void;
  onAddSchool: () => void;
}

export default function SchoolsTable({
  schools,
  loading,
  error,
  onSchoolClick,
  onAddSchool,
}: SchoolsTableProps) {
  const columns: Column<SchoolListItem>[] = [
    {
      key: "name",
      header: "School",
      cell: (school) => (
        <div className="min-w-0">
          <p className="truncate font-semibold text-slate-900 dark:text-white">
            {school.school_name || "Unnamed school"}
          </p>

          {school.school_code && (
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Code: {school.school_code}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "county",
      header: "County",
      cell: (school) => school.county || "—",
      hideOnMobile: true,
    },
    {
      key: "type",
      header: "Type",
      cell: (school) => schoolTypeLabel(school.school_type),
      hideOnMobile: true,
    },
    {
      key: "category",
      header: "Category",
      cell: (school) => schoolCategoryLabel(school.school_category),
      hideOnMobile: true,
    },
    {
      key: "status",
      header: "Status",
      cell: (school) => <SchoolStatusBadge isActive={school.is_active} />,
    },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="flex flex-col gap-2 border-b border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Registered schools
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            View and manage schools registered on SchoolOS.
          </p>
        </div>

        <span className="text-xs text-slate-500 dark:text-slate-400">
          {schools.length} {schools.length === 1 ? "school" : "schools"} loaded
        </span>
      </div>

      <DataTable
        columns={columns}
        data={schools}
        rowKey={(school) => school.id}
        loading={loading}
        error={error}
        onRowClick={onSchoolClick}
        emptyTitle="No schools found"
        emptyDescription="There are no schools matching your current filters. Register a school or adjust your search."
        emptyIcon={<BuildingLibraryIcon className="h-6 w-6" />}
        emptyAction={
          <Button onClick={onAddSchool}>
            <PlusIcon className="h-4 w-4" />
            Add School
          </Button>
        }
      />
    </div>
  );
}
