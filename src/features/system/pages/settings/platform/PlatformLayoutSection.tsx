// src/features/system/pages/settings/platform/PlatformLayoutSection.tsx
import { useEffect, useState } from "react";
import { Squares2X2Icon } from "@heroicons/react/24/outline";
import { Button, Input, useToast } from "../../../../../components/ui";
import type { Density } from "../../../../../api/branding";
import { normalizeError } from "../../../../../api/client";
import { SettingsSection } from "../SettingsSection";
import { useSystemBranding } from "./useSystemBranding";
import { useBranding } from "../../../../../context/BrandingContext";
import { cn } from "../../../../../lib/cn";

const DENSITY_OPTIONS: { value: Density; label: string; hint: string }[] = [
    {
        value: "compact",
        label: "Compact",
        hint: "Tighter spacing, denser tables",
    },
    { value: "comfortable", label: "Comfortable", hint: "Default balance" },
    { value: "spacious", label: "Spacious", hint: "More breathing room" },
];

export function PlatformLayoutSection() {
    const { branding, loading, saving, save } = useSystemBranding(true);
    const { reload: reloadResolved } = useBranding();
    const { success, error: toastError } = useToast();

    const [density, setDensity] = useState<Density>("comfortable");
    const [radius, setRadius] = useState(8);
    const [dirty, setDirty] = useState(false);

    useEffect(() => {
        if (!branding) return;
        setDensity(branding.density || "comfortable");
        setRadius(branding.border_radius_px ?? 8);
        setDirty(false);
    }, [branding]);

    async function handleSave() {
        try {
        await save({
            density,
            border_radius_px: radius,
        });
        await reloadResolved();
        setDirty(false);
        success("Layout preferences updated");
        } catch (err) {
        toastError(normalizeError(err).message);
        }
    }

    if (loading && !branding) {
        return (
        <SettingsSection icon={Squares2X2Icon} title="Layout">
            <p className="text-sm text-slate-500">Loading…</p>
        </SettingsSection>
        );
    }

    return (
        <SettingsSection
        icon={Squares2X2Icon}
        title="Layout"
        description="Default density and corner radius for platform chrome. Does not change the user’s light/dark theme preference."
        >
        <div className="space-y-5">
            <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Density
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
                {DENSITY_OPTIONS.map((opt) => {
                const selected = density === opt.value;
                return (
                    <button
                    key={opt.value}
                    type="button"
                    disabled={saving}
                    onClick={() => {
                        setDensity(opt.value);
                        setDirty(true);
                    }}
                    className={cn(
                        "rounded-xl border px-3 py-3 text-left transition",
                        selected
                        ? "border-indigo-400 bg-indigo-50 ring-2 ring-indigo-200 dark:border-indigo-600 dark:bg-indigo-950/40 dark:ring-indigo-800"
                        : "border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/40 dark:hover:bg-slate-800",
                    )}
                    >
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {opt.label}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">{opt.hint}</p>
                    </button>
                );
                })}
            </div>
            </div>

            <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Border radius (px)
            </label>
            <div className="flex items-center gap-4">
                <input
                type="range"
                min={0}
                max={24}
                value={radius}
                disabled={saving}
                onChange={(e) => {
                    setRadius(Number(e.target.value));
                    setDirty(true);
                }}
                className="h-2 flex-1 cursor-pointer accent-indigo-600"
                />
                <Input
                className="w-16"
                type="number"
                min={0}
                max={24}
                value={radius}
                disabled={saving}
                onChange={(e) => {
                    const n = Math.min(
                    24,
                    Math.max(0, Number(e.target.value) || 0),
                    );
                    setRadius(n);
                    setDirty(true);
                }}
                />
            </div>
            <div className="mt-3 flex gap-2">
                {[4, 8, 12, 16].map((r) => (
                <div
                    key={r}
                    className="h-10 w-16 border border-slate-200 bg-white dark:border-slate-600 dark:bg-slate-800"
                    style={{ borderRadius: r }}
                    title={`${r}px`}
                />
                ))}
                <div
                className="h-10 w-16 border-2 border-indigo-400 bg-indigo-50 dark:bg-indigo-950/40"
                style={{ borderRadius: radius }}
                title={`Current ${radius}px`}
                />
            </div>
            </div>

            <Button
            size="sm"
            loading={saving}
            disabled={!dirty}
            onClick={handleSave}
            >
            Save layout
            </Button>
        </div>
        </SettingsSection>
    );
    }
