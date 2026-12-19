// src/features/system/pages/settings/platform/PlatformLoginSection.tsx
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpTrayIcon,
  PhotoIcon,
  EnvelopeIcon,
} from "@heroicons/react/24/outline";
import { Button, Input, useToast } from "../../../../../components/ui";
import { normalizeError } from "../../../../../api/client";
import { SettingsSection } from "../SettingsSection";
import { useSystemBranding } from "./useSystemBranding";
import { useBranding } from "../../../../../context/BrandingContext";
import { cn } from "../../../../../lib/cn";

export function PlatformLoginSection() {
  const { branding, loading, saving, save, upload } = useSystemBranding(true);
  const { reload: reloadResolved } = useBranding();
  const { success, error: toastError } = useToast();

  const [welcome, setWelcome] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [dirty, setDirty] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!branding) return;
    setWelcome(branding.login_welcome_message || "");
    setEmail(branding.support_email || "");
    setPhone(branding.support_phone || "");
    setDirty(false);
  }, [branding]);

  async function handleSaveCopy() {
    try {
      await save({
        login_welcome_message: welcome,
        support_email: email,
        support_phone: phone,
      });
      await reloadResolved();
      setDirty(false);
      success("Login & support updated");
    } catch (err) {
      toastError(normalizeError(err).message);
    }
  }

  async function handleBackground(file: File | null) {
    if (!file) return;
    try {
      await upload({ login_background: file });
      await reloadResolved();
      success("Login background updated");
    } catch (err) {
      toastError(normalizeError(err).message);
    }
  }

  if (loading && !branding) {
    return (
      <SettingsSection icon={EnvelopeIcon} title="Login & support">
        <p className="text-sm text-slate-500">Loading…</p>
      </SettingsSection>
    );
  }

  return (
    <SettingsSection
      icon={EnvelopeIcon}
      title="Login & support"
      description="Public login surface and support contacts. User light/dark theme is unchanged — only the assets and copy you set here."
    >
      <div className="space-y-5">
        {/* Background upload */}
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Login background
          </p>
          <div
            className={cn(
              "relative flex min-h-32 items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/40",
            )}
          >
            {branding?.login_background ? (
              <img
                src={branding.login_background}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              <PhotoIcon className="h-10 w-10 text-slate-300" />
            )}
            <div className="relative z-10">
              <button
                type="button"
                disabled={saving}
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/90 px-3 py-1.5 text-xs font-medium text-slate-700 shadow ring-1 ring-slate-200 backdrop-blur dark:bg-slate-900/90 dark:text-slate-200 dark:ring-slate-600"
              >
                <ArrowUpTrayIcon className="h-3.5 w-3.5" />
                {branding?.login_background ? "Replace" : "Upload"}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                disabled={saving}
                onChange={(e) => handleBackground(e.target.files?.[0] ?? null)}
              />
            </div>
          </div>
        </div>

        <Input
          label="Welcome message"
          value={welcome}
          onChange={(e) => {
            setWelcome(e.target.value);
            setDirty(true);
          }}
          disabled={saving}
          placeholder="Welcome to SchoolOS"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Support email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setDirty(true);
            }}
            disabled={saving}
            placeholder="support@schoolos.ke"
          />
          <Input
            label="Support phone"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              setDirty(true);
            }}
            disabled={saving}
            placeholder="07XX XXX XXX"
          />
        </div>

        <Button
          size="sm"
          loading={saving}
          disabled={!dirty}
          onClick={handleSaveCopy}
        >
          Save login & support
        </Button>
      </div>
    </SettingsSection>
  );
}
