import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PlusIcon } from "@heroicons/react/24/outline";

import { Button, PageHeader, useToast } from "../../../components/ui";

import schoolsAPI, {
  type SchoolListItem,
  type SchoolType,
  type SchoolCategory,
} from "../../../api/schools";

import { normalizeError } from "../../../api/client";

// import SchoolFilters from "../components/schools/SchoolFilters";
import  SchoolFilters from "./schools/SchoolFilters"
import CountyFilterChip from "./schools/CountyFilterChip";
import SchoolsTable from "./schools/SchoolsTable";
import CreateSchoolModal from "./schools/CreateSchoolModal";

export default function SchoolsPage() {
  const { success, error: toastError } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [schools, setSchools] = useState<SchoolListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [county, setCounty] = useState(() => searchParams.get("county") || "");
  const [schoolType, setSchoolType] = useState<SchoolType | "">("");
  const [category, setCategory] = useState<SchoolCategory | "">("");

  // Registration modal
  const [createOpen, setCreateOpen] = useState(false);

  const hasFilters = Boolean(
    search.trim() || county.trim() || schoolType || category,
  );

  const fetchSchools = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const filtersApplied = Boolean(
        search.trim() || schoolType || category || county.trim(),
      );

      const response = filtersApplied
        ? await schoolsAPI.search({
            search: search.trim() || undefined,
            school_type: schoolType || undefined,
            category: category || undefined,
            county: county.trim() || undefined,
          })
        : await schoolsAPI.list();

      const data = response.data;
      const rows = Array.isArray(data) ? data : (data.results ?? []);

      setSchools(rows);
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [search, schoolType, category, county]);

  // Synchronize county filter with URL parameters.
  useEffect(() => {
    const countyFromUrl = searchParams.get("county") || "";
    setCounty((current) =>
      current === countyFromUrl ? current : countyFromUrl,
    );
  }, [searchParams]);

  // Debounced loading whenever filters change.
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void fetchSchools();
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [fetchSchools]);

  function clearFilters() {
    setSearch("");
    setCounty("");
    setSchoolType("");
    setCategory("");
    setSearchParams({});
  }

  function clearCountyFilter() {
    setCounty("");

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("county");
    setSearchParams(nextParams);
  }

  function handleSchoolCreated() {
    setCreateOpen(false);
    void fetchSchools();
    success("School created successfully");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Schools"
        description="Manage schools registered on SchoolOS."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <PlusIcon className="h-4 w-4" />
            Add School
          </Button>
        }
      />

      <SchoolFilters
        search={search}
        schoolType={schoolType}
        category={category}
        hasFilters={hasFilters}
        onSearchChange={setSearch}
        onSchoolTypeChange={setSchoolType}
        onCategoryChange={setCategory}
        onClear={clearFilters}
      />

      <CountyFilterChip county={county} onClear={clearCountyFilter} />

      <SchoolsTable
        schools={schools}
        loading={loading}
        error={error}
        onSchoolClick={(school) => navigate(`/system/schools/${school.id}`)}
        onAddSchool={() => setCreateOpen(true)}
      />

      <CreateSchoolModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={handleSchoolCreated}
        onError={toastError}
      />
    </div>
  );
}
