// src/features/system/pages/schools/AtRiskSchoolsPage.tsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
    import {
    ExclamationTriangleIcon,
    ClockIcon,
    NoSymbolIcon,
    BanknotesIcon,
    ArrowPathIcon,
} from "@heroicons/react/24/outline";
import {PieChart,Pie,Cell,ResponsiveContainer,Tooltip,Legend,BarChart,Bar,XAxis,YAxis,CartesianGrid,} from "recharts";
import { PageHeader, Button, Spinner } from "../../../../components/ui";
import schoolsAPI, { type SchoolListItem } from "../../../../api/schools";
import { normalizeError } from "../../../../api/client";
import { cn } from "../../../../lib/cn";
import { useBrandingOptional } from "../../../../context/BrandingContext";

type RiskReason =
    | "trial_ending"
    | "inactive"
    | "onboarding_stuck"
    | "trial_expired";

type Severity = "high" | "medium" | "low";

interface AtRiskRow {
    school: SchoolListItem;
    reasons: RiskReason[];
    severity: Severity;
    trialDays: number | null;
    }

    const REASON_META: Record<
    RiskReason,
    { label: string; icon: typeof ClockIcon; color: string }
    > = {
    trial_ending: {
        label: "Trial ending soon",
        icon: ClockIcon,
        color: "#f59e0b",
    },
    inactive: {
        label: "Inactive",
        icon: NoSymbolIcon,
        color: "#64748b",
    },
    onboarding_stuck: {
        label: "Onboarding stuck",
        icon: ExclamationTriangleIcon,
        color: "#ef4444",
    },
    trial_expired: {
        label: "Trial expired",
        icon: BanknotesIcon,
        color: "#dc2626",
    },
    };

    const SEVERITY_STYLES: Record<Severity, string> = {
    high: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
    medium:
        "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
    low: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    };

    const SEVERITY_COLORS = {
    high: "#ef4444",
    medium: "#f59e0b",
    low: "#94a3b8",
    };

    function daysSince(dateStr?: string | null) {
    if (!dateStr) return 0;
    return Math.max(
        0,
        Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000),
    );
    }

    function classifySchool(s: SchoolListItem): AtRiskRow | null {
    const reasons: RiskReason[] = [];
    const trialDays =
        typeof s.trial_days_remaining === "number" ? s.trial_days_remaining : null;

    if (!s.is_active) reasons.push("inactive");

    if (s.is_in_trial && trialDays != null && trialDays <= 14 && trialDays >= 0) {
        reasons.push("trial_ending");
    }

    if (
        s.trial_end_date &&
        !s.is_in_trial &&
        s.subscription_tier === "FREE_TRIAL"
    ) {
        reasons.push("trial_expired");
    }

    const stuckStatuses = ["pending", "principal_created", "structures_setup"];
    if (
        s.needs_onboarding_attention ||
        (s.onboarding_status &&
        stuckStatuses.includes(s.onboarding_status) &&
        daysSince(s.created_at) > 3)
    ) {
        reasons.push("onboarding_stuck");
    }

    if (reasons.length === 0) return null;

    let severity: Severity = "low";
    if (
        reasons.includes("trial_expired") ||
        reasons.includes("onboarding_stuck") ||
        (reasons.includes("trial_ending") && trialDays != null && trialDays <= 5) ||
        (reasons.includes("inactive") && reasons.length > 1)
    ) {
        severity = "high";
    } else if (reasons.includes("trial_ending") || reasons.includes("inactive")) {
        severity = "medium";
    }

    return { school: s, reasons, severity, trialDays };
    }

    export default function AtRiskSchoolsPage() {
    const navigate = useNavigate();
    const primary = useBrandingOptional()?.primary ?? "#0B5FFF";
    const [schools, setSchools] = useState<SchoolListItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [severityFilter, setSeverityFilter] = useState<"all" | Severity>("all");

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

    const atRisk = useMemo(() => {
        return schools
        .map(classifySchool)
        .filter((x): x is AtRiskRow => x !== null)
        .sort((a, b) => {
            const order = { high: 0, medium: 1, low: 2 };
            return order[a.severity] - order[b.severity];
        });
    }, [schools]);

    const filtered =
        severityFilter === "all"
        ? atRisk
        : atRisk.filter((r) => r.severity === severityFilter);

    const severityCounts = useMemo(() => {
        const c = { high: 0, medium: 0, low: 0 };
        atRisk.forEach((r) => {
        c[r.severity] += 1;
        });
        return c;
    }, [atRisk]);

    const pieData = [
        { name: "High", value: severityCounts.high, key: "high" },
        { name: "Medium", value: severityCounts.medium, key: "medium" },
        { name: "Low", value: severityCounts.low, key: "low" },
    ].filter((d) => d.value > 0);

    const reasonCounts = useMemo(() => {
        const map = new Map<RiskReason, number>();
        atRisk.forEach((r) => {
        r.reasons.forEach((reason) => {
            map.set(reason, (map.get(reason) || 0) + 1);
        });
        });
        return Array.from(map.entries()).map(([key, value]) => ({
        name: REASON_META[key].label,
        value,
        fill: REASON_META[key].color,
        }));
    }, [atRisk]);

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
            title="At-Risk Schools"
            description="Schools that need intervention — trials, inactivity, or stuck onboarding."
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

        {/* KPI strip */}
        <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 dark:border-red-800 dark:bg-red-950/30">
            <ExclamationTriangleIcon className="h-5 w-5 text-red-600" />
            <span className="text-sm font-medium text-red-800 dark:text-red-200">
                {severityCounts.high} high-severity
            </span>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900">
            <span className="font-semibold text-slate-900 dark:text-white">
                {atRisk.length}
            </span>{" "}
            <span className="text-slate-500">total at risk</span>
            </div>

            <div className="ml-auto flex gap-1 rounded-lg border border-slate-200 p-1 dark:border-slate-700">
            {(["all", "high", "medium", "low"] as const).map((s) => (
                <button
                key={s}
                type="button"
                onClick={() => setSeverityFilter(s)}
                className={cn(
                    "rounded-md px-3 py-1.5 text-xs font-medium capitalize transition",
                    severityFilter === s
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800",
                )}
                >
                {s}
                </button>
            ))}
            </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
            <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
                Severity mix
            </h3>
            {pieData.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-500">
                No at-risk schools
                </p>
            ) : (
                <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                    <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    >
                    {pieData.map((d) => (
                        <Cell
                        key={d.key}
                        fill={SEVERITY_COLORS[d.key as Severity]}
                        />
                    ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                </PieChart>
                </ResponsiveContainer>
            )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
            <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
                Risk factors
            </h3>
            {reasonCounts.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-500">
                No factors
                </p>
            ) : (
                <ResponsiveContainer width="100%" height={220}>
                <BarChart
                    data={reasonCounts}
                    layout="vertical"
                    margin={{ left: 8, right: 16 }}
                >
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
                    width={110}
                    tick={{ fontSize: 11 }}
                    />
                    <Tooltip />
                    <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                    {reasonCounts.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                    ))}
                    </Bar>
                </BarChart>
                </ResponsiveContainer>
            )}
            </div>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
            {filtered.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-500">
                No schools match this filter.
            </div>
            ) : (
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-700 dark:bg-slate-800/50">
                    <tr>
                    <th className="px-4 py-3 font-semibold">School</th>
                    <th className="px-4 py-3 font-semibold">Severity</th>
                    <th className="px-4 py-3 font-semibold">Risk factors</th>
                    <th className="px-4 py-3 font-semibold">Trial left</th>
                    <th className="px-4 py-3 font-semibold">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filtered.map(({ school, reasons, severity, trialDays }) => (
                    <tr
                        key={school.id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                        <td className="px-4 py-3">
                        <p className="font-medium text-slate-900 dark:text-white">
                            {school.school_name || "Unnamed"}
                        </p>
                        <p className="text-xs text-slate-500">
                            {school.county || "—"} ·{" "}
                            {school.subscription_tier || "—"}
                        </p>
                        </td>
                        <td className="px-4 py-3">
                        <span
                            className={cn(
                            "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
                            SEVERITY_STYLES[severity],
                            )}
                        >
                            {severity}
                        </span>
                        </td>
                        <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                            {reasons.map((r) => {
                            const meta = REASON_META[r];
                            const Icon = meta.icon;
                            return (
                                <span
                                key={r}
                                className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                                >
                                <Icon className="h-3 w-3" />
                                {meta.label}
                                </span>
                            );
                            })}
                        </div>
                        </td>
                        <td className="px-4 py-3">
                        {trialDays != null ? (
                            <span
                            className={cn(
                                "font-medium",
                                trialDays <= 5
                                ? "text-red-600 dark:text-red-400"
                                : "text-slate-700 dark:text-slate-300",
                            )}
                            >
                            {trialDays} days
                            </span>
                        ) : (
                            <span className="text-slate-400">—</span>
                        )}
                        </td>
                        <td className="px-4 py-3">
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate(`/system/schools/${school.id}`)}
                        >
                            Review
                        </Button>
                        </td>
                    </tr>
                    ))}
                </tbody>
                </table>
            </div>
            )}
        </div>
        </div>
    );
    }
