// src/features/system/pages/profile/RootProfilePage.tsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  UserCircleIcon,
  ShieldCheckIcon,
  MapPinIcon,
  EnvelopeIcon,
  KeyIcon,
} from "@heroicons/react/24/outline";

import {
  PageHeader,
  Button,
  Input,
  Select,
  Badge,
  useToast,
} from "../../../../components/ui";
import { useAuth } from "../../../../context/AuthContext";
import { useBrandingOptional } from "../../../../context/BrandingContext";
import usersAPI, { type UpdateMePayload } from "../../../../api/users";
import { normalizeError } from "../../../../api/client";
import { cn } from "../../../../lib/cn";

const GENDER_OPTIONS = [
  { value: "", label: "Prefer not to say" },
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

const LANGUAGE_OPTIONS = [
  { value: "", label: "Default" },
  { value: "en", label: "English" },
  { value: "sw", label: "Kiswahili" },
];

type FormState = {
  first_name: string;
  middle_name: string;
  last_name: string;
  email: string;
  phone: string;
  recovery_email: string;
  user_gender: string;
  preferred_language: string;
  county: string;
  sub_county: string;
  ward: string;
  address: string;
  profile_picture: string;
};

function emptyForm(): FormState {
  return {
    first_name: "",
    middle_name: "",
    last_name: "",
    email: "",
    phone: "",
    recovery_email: "",
    user_gender: "",
    preferred_language: "",
    county: "",
    sub_county: "",
    ward: "",
    address: "",
    profile_picture: "",
  };
}

export default function RootProfilePage() {
  const { currentUser, refreshUser, updateUser } = useAuth();
  const primary = useBrandingOptional()?.primary ?? "#0B5FFF";
  const { success, error: toastError } = useToast();

  const [form, setForm] = useState<FormState>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    setForm({
      first_name: currentUser.first_name || "",
      middle_name: currentUser.middle_name || "",
      last_name: currentUser.last_name || "",
      email: currentUser.email || "",
      phone: currentUser.phone || "",
      recovery_email: currentUser.recovery_email || "",
      user_gender: currentUser.user_gender || "",
      preferred_language: currentUser.preferred_language || "",
      county: currentUser.county || "",
      sub_county: currentUser.sub_county || "",
      ward: currentUser.ward || "",
      address: currentUser.address || "",
      profile_picture: currentUser.profile_picture || "",
    });
    setDirty(false);
  }, [currentUser]);

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: UpdateMePayload = {
        first_name: form.first_name.trim(),
        middle_name: form.middle_name.trim() || undefined,
        last_name: form.last_name.trim(),
        email: form.email.trim() || undefined,
        phone: form.phone.trim() || undefined,
        recovery_email: form.recovery_email.trim() || undefined,
        user_gender: form.user_gender || undefined,
        preferred_language: form.preferred_language || undefined,
        county: form.county.trim() || undefined,
        sub_county: form.sub_county.trim() || undefined,
        ward: form.ward.trim() || undefined,
        address: form.address.trim() || undefined,
        profile_picture: form.profile_picture.trim() || undefined,
      };

      const { data } = await usersAPI.updateMe(payload);
      updateUser(data);
      await refreshUser();
      setDirty(false);
      success("Profile updated");
    } catch (err) {
      toastError(normalizeError(err).message);
    } finally {
      setSaving(false);
    }
  }

  if (!currentUser) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Loading your profile…
      </div>
    );
  }

  const primaryRole =
    currentUser.roles?.find((r) => r.is_primary_role && r.is_active) ||
    currentUser.roles?.find((r) => r.is_active);
  const initial = (form.first_name || currentUser.login_id || "?")
    .charAt(0)
    .toUpperCase();
  const displayName =
    [form.first_name, form.last_name].filter(Boolean).join(" ") ||
    currentUser.full_name ||
    currentUser.login_id;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My profile"
        description="Your System Root identity. Changes apply to this account only — not platform branding or other users."
      />

      {/* Hero */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800/50">
        <div
          className="h-24 sm:h-28"
          style={{
            background: `linear-gradient(135deg, ${primary} 0%, #06B6D4 100%)`,
          }}
        />
        <div className="relative px-5 pb-5 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div className="-mt-10 flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-white shadow-lg dark:border-slate-800 sm:h-24 sm:w-24">
                {form.profile_picture ? (
                  <img
                    src={form.profile_picture}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center text-2xl font-bold text-white"
                    style={{ backgroundColor: primary }}
                  >
                    {initial}
                  </div>
                )}
              </div>
              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                    {displayName}
                  </h1>
                  {currentUser.is_active ? (
                    <Badge variant="success" dot>
                      Active
                    </Badge>
                  ) : (
                    <Badge variant="neutral" dot>
                      Inactive
                    </Badge>
                  )}
                  {primaryRole && (
                    <Badge variant="info">{primaryRole.role_name}</Badge>
                  )}
                </div>
                <p className="mt-1 font-mono text-sm text-slate-500 dark:text-slate-400">
                  {currentUser.login_id}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                to="/change-password"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
              >
                <KeyIcon className="h-4 w-4" />
                Change password
              </Link>
              <Link
                to="/system/settings"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
              >
                Settings
              </Link>
            </div>
          </div>
        </div>
      </section>

      <form onSubmit={handleSave} className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {/* Identity */}
          <Card
            icon={UserCircleIcon}
            title="Identity"
            description="Name as shown across the system portal."
          >
            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                label="First name"
                required
                value={form.first_name}
                onChange={(e) => setField("first_name", e.target.value)}
                disabled={saving}
              />
              <Input
                label="Middle name"
                value={form.middle_name}
                onChange={(e) => setField("middle_name", e.target.value)}
                disabled={saving}
              />
              <Input
                label="Last name"
                required
                value={form.last_name}
                onChange={(e) => setField("last_name", e.target.value)}
                disabled={saving}
              />
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Select
                label="Gender"
                options={GENDER_OPTIONS}
                value={form.user_gender}
                onChange={(e) => setField("user_gender", e.target.value)}
                disabled={saving}
              />
              <Select
                label="Preferred language"
                options={LANGUAGE_OPTIONS}
                value={form.preferred_language}
                onChange={(e) => setField("preferred_language", e.target.value)}
                disabled={saving}
              />
            </div>
            <div className="mt-4">
              <Input
                label="Profile picture URL"
                value={form.profile_picture}
                onChange={(e) => setField("profile_picture", e.target.value)}
                disabled={saving}
                placeholder="https://…"
                hint="Paste an image URL for now. File upload can be added when the backend exposes multipart on /me/."
              />
            </div>
          </Card>

          {/* Contact */}
          <Card
            icon={EnvelopeIcon}
            title="Contact"
            description="How we reach you for account recovery and notices."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Email"
                type="email"
                value={form.email}
                onChange={(e) => setField("email", e.target.value)}
                disabled={saving}
              />
              <Input
                label="Phone"
                value={form.phone}
                onChange={(e) => setField("phone", e.target.value)}
                disabled={saving}
                placeholder="07XX XXX XXX"
              />
              <div className="sm:col-span-2">
                <Input
                  label="Recovery email"
                  type="email"
                  value={form.recovery_email}
                  onChange={(e) => setField("recovery_email", e.target.value)}
                  disabled={saving}
                />
              </div>
            </div>
          </Card>

          {/* Location */}
          <Card
            icon={MapPinIcon}
            title="Location"
            description="Optional location on your account record."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="County"
                value={form.county}
                onChange={(e) => setField("county", e.target.value)}
                disabled={saving}
              />
              <Input
                label="Sub-county"
                value={form.sub_county}
                onChange={(e) => setField("sub_county", e.target.value)}
                disabled={saving}
              />
              <Input
                label="Ward"
                value={form.ward}
                onChange={(e) => setField("ward", e.target.value)}
                disabled={saving}
              />
              <Input
                label="Address"
                value={form.address}
                onChange={(e) => setField("address", e.target.value)}
                disabled={saving}
              />
            </div>
          </Card>
        </div>

        {/* Sidebar meta */}
        <div className="space-y-6">
          <Card
            icon={ShieldCheckIcon}
            title="Account"
            description="Read-only platform identifiers."
          >
            <dl className="space-y-3 text-sm">
              <Meta label="Login ID" value={currentUser.login_id} mono />
              <Meta label="Permanent ID" value={currentUser.permanent_id} mono />
              <Meta
                label="Primary role"
                value={primaryRole?.role_name || "—"}
              />
              <Meta
                label="Verified"
                value={currentUser.is_verified ? "Yes" : "No"}
              />
              <Meta
                label="Last login"
                value={formatDateTime(currentUser.last_login) || "Never"}
              />
              <Meta
                label="Joined"
                value={formatDate(currentUser.date_joined) || "—"}
              />
            </dl>
          </Card>

          <div className="sticky bottom-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-lg dark:border-slate-700 dark:bg-slate-800">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">
                {dirty
                  ? "You have unsaved changes."
                  : "All changes saved."}
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={!dirty || saving}
                  onClick={() => {
                    if (!currentUser) return;
                    setForm({
                      first_name: currentUser.first_name || "",
                      middle_name: currentUser.middle_name || "",
                      last_name: currentUser.last_name || "",
                      email: currentUser.email || "",
                      phone: currentUser.phone || "",
                      recovery_email: currentUser.recovery_email || "",
                      user_gender: currentUser.user_gender || "",
                      preferred_language:
                        currentUser.preferred_language || "",
                      county: currentUser.county || "",
                      sub_county: currentUser.sub_county || "",
                      ward: currentUser.ward || "",
                      address: currentUser.address || "",
                      profile_picture: currentUser.profile_picture || "",
                    });
                    setDirty(false);
                  }}
                >
                  Reset
                </Button>
                <Button
                  type="submit"
                  loading={saving}
                  disabled={!dirty || !form.first_name.trim() || !form.last_name.trim()}
                  style={{ backgroundColor: primary }}
                >
                  Save profile
                </Button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

function Card({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: typeof UserCircleIcon;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800/50 sm:p-6">
      <div className="mb-4 flex items-start gap-3">
        <div className="rounded-xl bg-slate-100 p-2 dark:bg-slate-700">
          <Icon className="h-5 w-5 text-slate-600 dark:text-slate-300" />
        </div>
        <div>
          <h2 className="font-semibold text-slate-900 dark:text-white">
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-xs text-slate-500">{description}</p>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}

function Meta({
  label,
  value,
  mono,
}: {
  label: string;
  value?: string | null;
  mono?: boolean;
}) {
  return (
    <div>
      <dt className="text-xs font-medium text-slate-400">{label}</dt>
      <dd
        className={cn(
          "mt-0.5 text-slate-800 dark:text-slate-200",
          mono && "font-mono text-xs",
          !value && "text-slate-400",
        )}
      >
        {value || "—"}
      </dd>
    </div>
  );
}

function formatDate(value?: string | null) {
  if (!value) return undefined;
  try {
    return new Date(value).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return value;
  }
}

function formatDateTime(value?: string | null) {
  if (!value) return undefined;
  try {
    return new Date(value).toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return value;
  }
}