// src/features/system/pages/analytics/GrowthAnalyticsPage.tsx
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowTrendingUpIcon,
  BuildingLibraryIcon,
  UsersIcon,
  CalendarDaysIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
  PieChart,
  Pie,
  Legend,
} from "recharts";
import { PageHeader, Button, Spinner } from "../../../../components/ui";
import schoolsAPI, {
  type SchoolListItem,
  type SchoolStatistics,
} from "../../../../api/schools";
import systemAPI from "../../../../api/system";
import { normalizeError } from "../../../../api/client";
import { cn } from "../../../../lib/cn";
import { useBrandingOptional } from "../../../../context/BrandingContext";

const TYPE_COLORS = [
  "#0B5FFF",
  "#8b5cf6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#06b6d4",
];

const CATEGORY_COLORS: Record<string, string> = {
  public: "#0B5FFF",
  private: "#8b5cf6",
  mission: "#10b981",
  international: "#f59e0b",
  community: "#64748b",
};

function monthKey(dateStr: string) {
  const d = new Date(dateStr);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(key: string) {
  const [y, m] = key.split("-");
  const names = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${names[Number(m) - 1]} ${y.slice(2)}`;
}

export default function GrowthAnalyticsPage() {
  const primary = useBrandingOptional()?.primary ?? "#0B5FFF";
  const [schools, setSchools] = useState<SchoolListItem[]>([]);
  const [stats, setStats] = useState<SchoolStatistics | null>(null);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [range, setRange] = useState<"6m" | "12m" | "all">("12m");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [schoolsRes, statsRes, dashRes] = await Promise.all([
        schoolsAPI.list({ page_size: 500 }),
        schoolsAPI.statistics?.() ?? Promise.resolve({ data: null }),
        systemAPI.getDashboard(),
      ]);

      const rows = Array.isArray(schoolsRes.data)
        ? schoolsRes.data
        : (schoolsRes.data?.results ?? []);
      setSchools(rows);

      if (statsRes?.data) setStats(statsRes.data as SchoolStatistics);

      setTotalUsers(dashRes.data.summary?.total_users ?? 0);
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const monthlyGrowth = useMemo(() => {
    const map = new Map<string, number>();
    schools.forEach((s) => {
      if (!s.created_at) return;
      const key = monthKey(s.created_at);
      map.set(key, (map.get(key) || 0) + 1);
    });
    const keys = Array.from(map.keys()).sort();
    let slice = keys;
    if (range === "6m") slice = keys.slice(-6);
    if (range === "12m") slice = keys.slice(-12);

    let cumulative = 0;
    // include earlier months in cumulative baseline
    const earlier = keys.filter((k) => !slice.includes(k));
    earlier.forEach((k) => {
      cumulative += map.get(k) || 0;
    });

    return slice.map((k) => {
      const added = map.get(k) || 0;
      cumulative += added;
      return {
        label: monthLabel(k),
        added,
        total: cumulative,
      };
    });
  }, [schools, range]);

  const countyData = useMemo(() => {
    if (stats?.by_county_top10?.length) {
      return stats.by_county_top10.map((c) => ({
        name: c.county || "Unknown",
        count: c.count,
      }));
    }
    const map = new Map<string, number>();
    schools.forEach((s) => {
      const c = (s.county || "Unknown").trim() || "Unknown";
      map.set(c, (map.get(c) || 0) + 1);
    });
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [stats, schools]);

  const typeData = useMemo(() => {
    if (stats?.by_type?.length) {
      return stats.by_type.map((t) => ({
        name: t.school_type,
        value: t.count,
      }));
    }
    const map = new Map<string, number>();
    schools.forEach((s) => {
      map.set(s.school_type, (map.get(s.school_type) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [stats, schools]);

  const categoryData = useMemo(() => {
    if (stats?.by_category?.length) {
      return stats.by_category.map((c) => ({
        name: c.school_category,
        value: c.count,
      }));
    }
    const map = new Map<string, number>();
    schools.forEach((s) => {
      map.set(s.school_category, (map.get(s.school_category) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [stats, schools]);

  const totalSchools = stats?.total_schools ?? schools.length;
  const activeSchools =
    stats?.active_schools ?? schools.filter((s) => s.is_active).length;
  const thisMonthAdded =
    monthlyGrowth.length > 0
      ? monthlyGrowth[monthlyGrowth.length - 1].added
      : 0;
  const prevMonthAdded =
    monthlyGrowth.length > 1
      ? monthlyGrowth[monthlyGrowth.length - 2].added
      : 0;
  const momGrowth =
    prevMonthAdded > 0
      ? Math.round(((thisMonthAdded - prevMonthAdded) / prevMonthAdded) * 100)
      : thisMonthAdded > 0
        ? 100
        : 0;

  if (loading && !schools.length && !stats) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner size="lg" style={{ color: primary }} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="School Growth"
        description="How the platform is expanding across schools, counties, and categories."
        actions={
          <div className="flex items-center gap-2">
            <div className="flex gap-1 rounded-lg border border-slate-200 p-1 dark:border-slate-700">
              {(["6m", "12m", "all"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-xs font-medium uppercase transition",
                    range === r
                      ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800",
                  )}
                >
                  {r}
                </button>
              ))}
            </div>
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
          </div>
        }
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      {/* KPI row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/40">
              <BuildingLibraryIcon className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {totalSchools}
              </p>
              <p className="text-xs text-slate-500">Total schools</p>
            </div>
          </div>
          <p className="mt-3 text-xs font-medium text-emerald-600">
            +{thisMonthAdded} this month
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/40">
              <UsersIcon className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {totalUsers.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500">Total users</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100 dark:bg-violet-900/40">
              <ArrowTrendingUpIcon className="h-5 w-5 text-violet-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {momGrowth}%
              </p>
              <p className="text-xs text-slate-500">MoM school adds</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/40">
              <CalendarDaysIcon className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {activeSchools}
              </p>
              <p className="text-xs text-slate-500">Active schools</p>
            </div>
          </div>
        </div>
      </div>

      {/* Cumulative + new schools chart */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
        <h3 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">
          School growth over time
        </h3>
        {monthlyGrowth.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-500">
            Not enough date data yet
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={monthlyGrowth}>
              <defs>
                <linearGradient id="growthFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={primary} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={primary} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                className="stroke-slate-200 dark:stroke-slate-700"
              />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={36} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="total"
                name="Cumulative schools"
                stroke={primary}
                fill="url(#growthFill)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="added"
                name="New this month"
                stroke="#8b5cf6"
                fill="transparent"
                strokeWidth={2}
                strokeDasharray="4 4"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* County + type */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
          <h3 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">
            Top counties
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={countyData} layout="vertical" margin={{ left: 4 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                className="stroke-slate-200 dark:stroke-slate-700"
                horizontal={false}
              />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fontSize: 11 }}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={90}
                tick={{ fontSize: 11 }}
              />
              <Tooltip />
              <Bar
                dataKey="count"
                name="Schools"
                fill={primary}
                radius={[0, 6, 6, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
          <h3 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">
            By school type
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={typeData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={2}
              >
                {typeData.map((_, i) => (
                  <Cell key={i} fill={TYPE_COLORS[i % TYPE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
        <h3 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">
          By category
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={categoryData}>
            <CartesianGrid
              strokeDasharray="3 3"
              className="stroke-slate-200 dark:stroke-slate-700"
            />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={32} />
            <Tooltip />
            <Bar dataKey="value" name="Schools" radius={[6, 6, 0, 0]}>
              {categoryData.map((entry, i) => (
                <Cell
                  key={i}
                  fill={
                    CATEGORY_COLORS[entry.name] ||
                    TYPE_COLORS[i % TYPE_COLORS.length]
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
