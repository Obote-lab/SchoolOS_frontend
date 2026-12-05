// src/features/system/pages/schools/OnboardingPipelinePage.tsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  AcademicCapIcon,
  BuildingLibraryIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid,
} from "recharts";
import { PageHeader, Button, Spinner } from "../../../../components/ui";
import schoolsAPI, {
  type SchoolListItem,
  type OnboardingStatus,
  ONBOARDING_STATUS_LABELS,
} from "../../../../api/schools";
import { normalizeError } from "../../../../api/client";
import { cn } from "../../../../lib/cn";
import { useBrandingOptional } from "../../../../context/BrandingContext";

const STAGE_ORDER: OnboardingStatus[] = [
  "pending",
  "principal_created",
  "structures_setup",
  "active",
];

const STAGE_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  principal_created: "#3b82f6",
  structures_setup: "#8b5cf6",
  active: "#10b981",
  suspended: "#ef4444",
  archived: "#64748b",
};

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; icon: typeof ClockIcon }
> = {
  pending: {
    label: "Pending Setup",
    color:
      "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
    icon: ClockIcon,
  },
  principal_created: {
    label: "Principal Created",
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
    icon: AcademicCapIcon,
  },
  structures_setup: {
    label: "Structures Setup",
    color:
      "bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300",
    icon: BuildingLibraryIcon,
  },
  active: {
    label: "Active",
    color:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
    icon: CheckCircleIcon,
  },
};

function daysSince(dateStr?: string | null) {
  if (!dateStr) return 0;
  const d = new Date(dateStr);
  return Math.max(0, Math.floor((Date.now() - d.getTime()) / 86400000));
}

export default function OnboardingPipelinePage() {
  const navigate = useNavigate();
  const primary = useBrandingOptional()?.primary ?? "#0B5FFF";
  const [schools, setSchools] = useState<SchoolListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<OnboardingStatus | "all">(
    "all",
  );

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await schoolsAPI.list({ page_size: 500 });
      const rows = Array.isArray(res.data)
        ? res.data
        : (res.data.results ?? []);
      setSchools(rows);
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const pipeline = useMemo(
    () =>
      schools.filter(
        (s) =>
          s.onboarding_status &&
          s.onboarding_status !== "active" &&
          s.onboarding_status !== "archived",
      ),
    [schools],
  );

  const filtered = useMemo(() => {
    if (statusFilter === "all") return pipeline;
    return pipeline.filter((s) => s.onboarding_status === statusFilter);
  }, [pipeline, statusFilter]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: pipeline.length };
    STAGE_ORDER.forEach((s) => {
      map[s] = pipeline.filter((x) => x.onboarding_status === s).length;
    });
    return map;
  }, [pipeline]);

  const chartData = STAGE_ORDER.map((s) => ({
    name: STATUS_CONFIG[s]?.label ?? s,
    count: counts[s] || 0,
    key: s,
  }));

  const attentionCount = pipeline.filter(
    (s) =>
      s.needs_onboarding_attention ||
      (s.onboarding_status === "pending" && daysSince(s.created_at) > 3),
  ).length;

  if (loading && !schools.length) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner size="lg" style={{ color: primary }} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Onboarding Pipeline"
        description="Live schools moving from registration to full activation."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={fetchData}
            disabled={loading}
          >
            <ArrowPathIcon
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        }
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Stage cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
        <button
          type="button"
          onClick={() => setStatusFilter("all")}
          className={cn(
            "rounded-xl border p-4 text-left transition",
            statusFilter === "all"
              ? "border-blue-500 bg-blue-50 dark:bg-blue-950/40"
              : "border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800",
          )}
        >
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {counts.all}
          </p>
          <p className="text-xs text-slate-500">In pipeline</p>
        </button>
        {STAGE_ORDER.map((stage) => {
          const cfg = STATUS_CONFIG[stage];
          const Icon = cfg.icon;
          return (
            <button
              key={stage}
              type="button"
              onClick={() => setStatusFilter(stage)}
              className={cn(
                "rounded-xl border p-4 text-left transition",
                statusFilter === stage
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-950/40"
                  : "border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800",
              )}
            >
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                  {counts[stage]}
                </p>
                <Icon className="h-5 w-5 text-slate-400" />
              </div>
              <p className="mt-1 text-xs text-slate-500">{cfg.label}</p>
            </button>
          );
        })}
      </div>

      {/* Chart */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
        <h3 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">
          Pipeline distribution
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart
            data={chartData}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              className="stroke-slate-200 dark:stroke-slate-700"
            />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={32} />
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #e2e8f0",
                fontSize: 12,
              }}
            />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {chartData.map((entry) => (
                <Cell
                  key={entry.key}
                  fill={STAGE_COLORS[entry.key] || primary}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {attentionCount > 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-800 dark:bg-amber-950/30">
          <ExclamationTriangleIcon className="h-5 w-5 shrink-0 text-amber-600" />
          <p className="text-sm text-amber-800 dark:text-amber-200">
            <span className="font-semibold">{attentionCount} schools</span> need
            attention (stuck or incomplete).
          </p>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-sm text-slate-500">
            No schools in this stage.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-700 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3 font-semibold">School</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Progress</th>
                  <th className="px-4 py-3 font-semibold">Principal</th>
                  <th className="px-4 py-3 font-semibold">Age</th>
                  <th className="px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((school) => {
                  const status = school.onboarding_status || "pending";
                  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
                  const progress = school.onboarding_progress ?? 0;
                  const age = daysSince(school.created_at);
                  const attention =
                    school.needs_onboarding_attention ||
                    (status === "pending" && age > 3);
                  return (
                    <tr
                      key={school.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900 dark:text-white">
                          {school.school_name || "Unnamed"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {school.county || "—"} · {school.school_type}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                            cfg.color,
                          )}
                        >
                          {cfg.label}
                        </span>
                        {attention && (
                          <span className="ml-2 inline-flex rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700 dark:bg-red-900/40 dark:text-red-300">
                            Attention
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${progress}%`,
                                backgroundColor:
                                  STAGE_COLORS[status] || primary,
                              }}
                            />
                          </div>
                          <span className="text-xs text-slate-500">
                            {progress}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {school.principal_name || (
                          <span className="text-slate-400">Not assigned</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "font-medium",
                            age > 5
                              ? "text-red-600 dark:text-red-400"
                              : "text-slate-700 dark:text-slate-300",
                          )}
                        >
                          {age}d
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            navigate(`/system/schools/${school.id}`)
                          }
                        >
                          Open
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
