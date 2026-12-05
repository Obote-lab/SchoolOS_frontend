// src/features/system/pages/users/UsersLayout.tsx
import { NavLink, Outlet } from "react-router-dom";
import {
  UsersIcon,
  AcademicCapIcon,
  UserGroupIcon,
  UserPlusIcon,
} from "@heroicons/react/24/outline";
import { cn } from "../../../../lib/cn";
import { useBrandingOptional } from "../../../../context/BrandingContext";

const TABS = [
  { to: "/system/users", end: true, label: "All users", icon: UsersIcon },
  {
    to: "/system/users/staff",
    end: false,
    label: "Staff",
    icon: AcademicCapIcon,
  },
  {
    to: "/system/users/students",
    end: false,
    label: "Students",
    icon: UserGroupIcon,
  },
  {
    to: "/system/users/parents",
    end: false,
    label: "Parents / Guardians",
    icon: UserPlusIcon,
  },
];

export default function UsersLayout() {
  const primary = useBrandingOptional()?.primary ?? "#0B5FFF";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800/50">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                cn(
                  "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition",
                  isActive
                    ? "text-white shadow-sm"
                    : "text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-700",
                )
              }
              style={({ isActive }) =>
                isActive ? { backgroundColor: primary } : undefined
              }
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </NavLink>
          );
        })}
      </div>

      <Outlet />
    </div>
  );
}
