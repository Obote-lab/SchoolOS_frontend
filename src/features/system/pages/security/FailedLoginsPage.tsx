// src/features/system/pages/security/FailedLoginsPage.tsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LockClosedIcon,
  ExclamationTriangleIcon,
  ShieldExclamationIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";
import {PieChart,Pie,Cell,ResponsiveContainer,Tooltip,Legend,BarChart,Bar,XAxis,YAxis,CartesianGrid,} from "recharts";
import {
  PageHeader,
  Button,
  Spinner,
  useToast,
} from "../../../../components/ui";
import usersAPI, { type User } from "../../../../api/users";
import { normalizeError } from "../../../../api/client";
import { cn } from "../../../../lib/cn";
import { useBrandingOptional } from "../../../../context/BrandingContext";

export default function FailedLoginsPage() {
    const navigate = useNavigate();
    const { success, error: toastError } = useToast();
    const primary = useBrandingOptional()?.primary ?? "#0B5FFF";

    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showLockedOnly, setShowLockedOnly] = useState(true);
    const [unlockingId, setUnlockingId] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
        const res = await usersAPI.list({ page_size: 300 });
        const rows = Array.isArray(res.data)
            ? res.data
            : (res.data.results ?? []);
        setUsers(rows);
        } catch (err) {
        setError(normalizeError(err).message);
        } finally {
        setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchData();
    }, [fetchData]);

    const lockedUsers = useMemo(() => users.filter((u) => u.is_locked), [users]);

    const inactiveOrRestricted = useMemo(
        () =>
        users.filter(
            (u) => u.is_locked || !u.is_active || !u.can_login || !u.is_verified,
        ),
        [users],
    );

    const displayRows = showLockedOnly ? lockedUsers : inactiveOrRestricted;

    const statusPie = useMemo(() => {
        const locked = lockedUsers.length;
        const inactive = users.filter((u) => !u.is_active && !u.is_locked).length;
        const unverified = users.filter(
        (u) => !u.is_verified && u.is_active && !u.is_locked,
        ).length;
        return [
        { name: "Locked", value: locked, color: "#ef4444" },
        { name: "Inactive", value: inactive, color: "#64748b" },
        { name: "Unverified", value: unverified, color: "#f59e0b" },
        ].filter((d) => d.value > 0);
    }, [users, lockedUsers]);

    async function handleUnlock(user: User) {
        setUnlockingId(user.id);
        try {
        await usersAPI.unlock(user.id);
        success(`Unlocked ${user.full_name || user.login_id}`);
        await fetchData();
        } catch (err) {
        toastError(normalizeError(err).message);
        } finally {
        setUnlockingId(null);
        }
    }

    if (loading && !users.length) {
        return (
        <div className="flex min-h-[40vh] items-center justify-center">
            <Spinner size="lg" style={{ color: primary }} />
        </div>
        );
    }

    return (
        <div className="space-y-6">
        <PageHeader
            title="Security — Locked & Restricted Accounts"
            description="Accounts locked after failed attempts, inactive, or blocked from login."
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

        {/* KPIs */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/40">
                <LockClosedIcon className="h-5 w-5 text-red-600" />
                </div>
                <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                    {lockedUsers.length}
                </p>
                <p className="text-xs text-slate-500">Currently locked</p>
                </div>
            </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/40">
                <ShieldExclamationIcon className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                    {inactiveOrRestricted.length}
                </p>
                <p className="text-xs text-slate-500">Restricted total</p>
                </div>
            </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
                <ExclamationTriangleIcon className="h-5 w-5 text-slate-600" />
                </div>
                <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                    {users.filter((u) => !u.is_verified).length}
                </p>
                <p className="text-xs text-slate-500">Unverified</p>
                </div>
            </div>
            </div>
        </div>

        {/* Chart + filter */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900 lg:col-span-1">
            <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
                Account status mix
            </h3>
            {statusPie.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">
                All clear
                </p>
            ) : (
                <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                    <Pie
                    data={statusPie}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={3}
                    >
                    {statusPie.map((d, i) => (
                        <Cell key={i} fill={d.color} />
                    ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                </PieChart>
                </ResponsiveContainer>
            )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900 lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Accounts needing attention
                </h3>
                <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                <input
                    type="checkbox"
                    checked={showLockedOnly}
                    onChange={(e) => setShowLockedOnly(e.target.checked)}
                    className="rounded border-slate-300"
                />
                Locked only
                </label>
            </div>

            <div className="overflow-x-auto">
                {displayRows.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-500">
                    No accounts in this view.
                </p>
                ) : (
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-700">
                    <tr>
                        <th className="px-3 py-2 font-semibold">User</th>
                        <th className="px-3 py-2 font-semibold">Status</th>
                        <th className="px-3 py-2 font-semibold">Last login</th>
                        <th className="px-3 py-2 font-semibold">Actions</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {displayRows.map((user) => (
                        <tr
                        key={user.id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                        >
                        <td className="px-3 py-3">
                            <p className="font-medium text-slate-900 dark:text-white">
                            {user.full_name || "—"}
                            </p>
                            <p className="text-xs text-slate-500">
                            {user.login_id}
                            </p>
                        </td>
                        <td className="px-3 py-3">
                            <div className="flex flex-wrap gap-1">
                            {user.is_locked && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-medium text-red-800 dark:bg-red-900/40 dark:text-red-300">
                                <LockClosedIcon className="h-3 w-3" />
                                Locked
                                </span>
                            )}
                            {!user.is_active && (
                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                                Inactive
                                </span>
                            )}
                            {!user.is_verified && (
                                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                                Unverified
                                </span>
                            )}
                            {!user.can_login && user.is_active && (
                                <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[11px] font-medium text-orange-800 dark:bg-orange-900/40 dark:text-orange-300">
                                Login disabled
                                </span>
                            )}
                            </div>
                        </td>
                        <td className="px-3 py-3 text-slate-600 dark:text-slate-400">
                            {user.last_login
                            ? new Date(user.last_login).toLocaleString()
                            : "Never"}
                        </td>
                        <td className="px-3 py-3">
                            <div className="flex gap-2">
                            {user.is_locked && (
                                <Button
                                size="sm"
                                variant="outline"
                                disabled={unlockingId === user.id}
                                onClick={() => handleUnlock(user)}
                                >
                                {unlockingId === user.id ? "…" : "Unlock"}
                                </Button>
                            )}
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => navigate(`/system/users/${user.id}`)}
                            >
                                View
                            </Button>
                            </div>
                        </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
                )}
            </div>
            </div>
        </div>
        </div>
    );
    }
