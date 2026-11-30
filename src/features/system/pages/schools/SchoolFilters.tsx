import { Button, Input, Select } from "../../../../components/ui";

import {
  SCHOOL_TYPE_OPTIONS,
  SCHOOL_CATEGORY_OPTIONS,
  type SchoolType,
  type SchoolCategory,
} from "../../../../api/schools";

interface SchoolFiltersProps {
  search: string;
  schoolType: SchoolType | "";
  category: SchoolCategory | "";
  hasFilters: boolean;
  onSearchChange: (value: string) => void;
  onSchoolTypeChange: (value: SchoolType | "") => void;
  onCategoryChange: (value: SchoolCategory | "") => void;
  onClear: () => void;
}

export default function SchoolFilters({
  search,
  schoolType,
  category,
  hasFilters,
  onSearchChange,
  onSchoolTypeChange,
  onCategoryChange,
  onClear,
}: SchoolFiltersProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        <div className="min-w-0 flex-1">
          <Input
            placeholder="Search by name, code, or county..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <div className="w-full lg:w-48">
          <Select
            options={[
              { value: "", label: "All types" },
              ...SCHOOL_TYPE_OPTIONS,
            ]}
            value={schoolType}
            onChange={(e) =>
              onSchoolTypeChange(e.target.value as SchoolType | "")
            }
          />
        </div>

        <div className="w-full lg:w-48">
          <Select
            options={[
              { value: "", label: "All categories" },
              ...SCHOOL_CATEGORY_OPTIONS,
            ]}
            value={category}
            onChange={(e) =>
              onCategoryChange(e.target.value as SchoolCategory | "")
            }
          />
        </div>

        {hasFilters && (
          <Button
            variant="ghost"
            size="md"
            onClick={onClear}
            className="shrink-0"
          >
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}
