// src/features/system/layouts/sidebar/navigation.ts
import {
  HomeIcon,
  BuildingLibraryIcon,
  UsersIcon,
  UserGroupIcon,
  MapIcon,
  ClipboardDocumentListIcon,
  Cog6ToothIcon,
  ChartBarIcon,
  ShieldCheckIcon,
  BellAlertIcon,
  SwatchIcon,
  ServerStackIcon,
  DocumentTextIcon,
  KeyIcon,
  QuestionMarkCircleIcon,
  AcademicCapIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  GlobeAltIcon,
  FlagIcon,
  LockClosedIcon,
  DocumentChartBarIcon,
  UserPlusIcon,
  BuildingOffice2Icon,
  ChartPieIcon,
  ArrowTrendingUpIcon,
  BanknotesIcon,
} from "@heroicons/react/24/outline";
import type { ComponentType, SVGProps } from "react";

export type NavIcon = ComponentType<SVGProps<SVGSVGElement>>;

export interface NavItem {
  label: string;
  path?: string; // optional when it has children
  icon: NavIcon;
  accent?: "default" | "warning" | "success" | "danger";
  badge?: string | number;
  children?: NavItem[];
}

export interface NavSection {
  section: string;
  items: NavItem[];
}

export const navigation: NavSection[] = [
  {
    section: "Overview",
    items: [
      { label: "Dashboard", path: "/system/dashboard", icon: HomeIcon },
      {
        label: "Analytics",
        icon: ChartBarIcon,
        children: [
          {
            label: "Platform overview",
            path: "/system/analytics",
            icon: ChartPieIcon,
          },
          {
            label: "School growth",
            path: "/system/analytics/growth",
            icon: ArrowTrendingUpIcon,
          },
          {
            label: "Usage & adoption",
            path: "/system/analytics/usage",
            icon: DocumentChartBarIcon,
          },
          {
            label: "Subscriptions",
            path: "/system/analytics/subscriptions",
            icon: BanknotesIcon,
          },
        ],
      },
    ],
  },
  {
    section: "Management",
    items: [
      {
        label: "Schools",
        icon: BuildingLibraryIcon,
        children: [
          {
            label: "All schools",
            path: "/system/schools",
            icon: BuildingLibraryIcon,
          },
          {
            label: "Onboarding pipeline",
            path: "/system/schools/onboarding",
            icon: ClockIcon,
          },
          {
            label: "Trials & subscriptions",
            path: "/system/schools/subscriptions",
            icon: BanknotesIcon,
          },
          {
            label: "At-risk schools",
            path: "/system/schools/at-risk",
            icon: ExclamationTriangleIcon,
            accent: "warning",
          },
        ],
      },
      {
        label: "Users",
        icon: UsersIcon,
        children: [
          { label: "All users", path: "/system/users", icon: UsersIcon },
          {
            label: "Staff",
            path: "/system/users/staff",
            icon: AcademicCapIcon,
          },
          {
            label: "Students",
            path: "/system/users/students",
            icon: UserGroupIcon,
          },
          {
            label: "Parents / Guardians",
            path: "/system/users/parents",
            icon: UserPlusIcon,
          },
        ],
      },
      {
        label: "Administrators",
        icon: UserGroupIcon,
        children: [
          {
            label: "System admins",
            path: "/system/administrators",
            icon: ShieldCheckIcon,
          },
          {
            label: "Regional admins",
            path: "/system/administrators/regional",
            icon: MapIcon,
          },
          {
            label: "Principals",
            path: "/system/administrators/principals",
            icon: BuildingOffice2Icon,
          },
        ],
      },
      {
        label: "Regions",
        icon: MapIcon,
        children: [
          {
            label: "Counties / Regions",
            path: "/system/regions",
            icon: MapIcon,
          },
          {
            label: "Regional assignments",
            path: "/system/regions/assignments",
            icon: UserGroupIcon,
          },
          {
            label: "Coverage",
            path: "/system/regions/coverage",
            icon: GlobeAltIcon,
          },
        ],
      },
    ],
  },
  {
    section: "Compliance & Security",
    items: [
      {
        label: "Audit Logs",
        path: "/system/audit-logs",
        icon: ClipboardDocumentListIcon,
      },
      {
        label: "Roles & Access",
        icon: ShieldCheckIcon,
        children: [
          {
            label: "Roles",
            path: "/system/roles",
            icon: ShieldCheckIcon,
          },
          {
            label: "Permission matrix",
            path: "/system/roles/permissions",
            icon: KeyIcon,
          },
        ],
      },
      {
        label: "Security Center",
        icon: LockClosedIcon,
        children: [
          {
            label: "Failed logins",
            path: "/system/security/failed-logins",
            icon: ExclamationTriangleIcon,
            accent: "danger",
          },
          {
            label: "Locked accounts",
            path: "/system/security/locked",
            icon: LockClosedIcon,
          },
          {
            label: "Security events",
            path: "/system/security/events",
            icon: BellAlertIcon,
          },
        ],
      },
      {
        label: "Notifications",
        path: "/system/notifications",
        icon: BellAlertIcon,
      },
    ],
  },
  {
    section: "Platform",
    items: [
      {
        label: "Branding",
        path: "/system/branding",
        icon: SwatchIcon,
      },
      {
        label: "Feature Flags",
        path: "/system/feature-flags",
        icon: FlagIcon,
      },
      {
        label: "System Health",
        path: "/system/health",
        icon: ServerStackIcon,
      },
      {
        label: "API & Keys",
        path: "/system/api-keys",
        icon: KeyIcon,
      },
      {
        label: "Documentation",
        path: "/system/docs",
        icon: DocumentTextIcon,
      },
      {
        label: "Help Center",
        path: "/system/help",
        icon: QuestionMarkCircleIcon,
      },
      {
        label: "Settings",
        path: "/system/settings",
        icon: Cog6ToothIcon,
      },
    ],
  },
];
