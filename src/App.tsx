// src/App.tsx
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { ProtectedRoute } from "./components/ProtectedRoute";
import { LoginPage } from "./features/auth/LoginPage";
import ChangePasswordPage from "./features/auth/ChangePasswordPage";

import SystemRootLayout from "./features/system/layouts/SystemRootLayout";
import SystemDashboard from "./features/system/pages/SystemDashboard";
import SchoolsPage from "./features/system/pages/SchoolsPage";
import SchoolDetailPage from "./features/system/pages/SchoolDetailPage";
import UsersPage from "./features/system/pages/UsersPage";

import UsersLayout from "./features/system/pages/users/UsersLayout";
import AllUsersPage from "./features/system/pages/users/AllUsersPage";
import StaffUsersPage from "./features/system/pages/users/StaffUsersPage";
import StudentsUsersPage from "./features/system/pages/users/StudentsUsersPage";
import ParentsUsersPage from "./features/system/pages/users/ParentsUsersPage";
//
import UserDetailPage from "./features/system/pages/UserDetailPage";
import AdministratorsPage from "./features/system/pages/AdministratorsPage";
import AdministratorDetailPage from "./features/system/pages/AdministratorDetailPage";
import RegionsPage from "./features/system/pages/RegionsPage";
import AuditLogsPage from "./features/system/pages/AuditLogsPage";
import SystemSettingsPage from "./features/system/pages/SystemSettingsPage";
import AnalyticsPage from "./features/system/pages/analytics/AnalyticsPage";
import BrandingPage from "./features/system/pages/branding/BrandingPage";
import RolesAccessPage from "./features/system/pages/RolesAccessPage";

// New pages
import OnboardingPipelinePage from "./features/system/pages/schools/OnboardingPipelinePage";
import AtRiskSchoolsPage from "./features/system/pages/schools/AtRiskSchoolsPage";
import FailedLoginsPage from "./features/system/pages/security/FailedLoginsPage";
import GrowthAnalyticsPage from "./features/system/pages/analytics/GrowthAnalyticsPage";


import { RegionalProtectedRoute } from "./components/RegionalProtectedRoute";
import RegionalLayout from "./features/regional/layouts/RegionalLayout";
import RegionalDashboard from "./features/regional/pages/RegionalDashboard";
import RegionalSettingsPage from "./features/regional/pages/RegionalSettingsPage";
import RegionalComingSoon from "./features/regional/pages/RegionalComingSoon";


import AdministratorsLayout from "./features/system/pages/administrators/AdministratorsLayout";
import SystemAdminsPage from "./features/system/pages/administrators/SystemAdminsPage";
import RegionalAdminsPage from "./features/system/pages/administrators/RegionalAdminsPage";
import PrincipalsPage from "./features/system/pages/administrators/PrincipalsPage";

import RootProfilePage from "./features/system/pages/profile/RootProfilePage";










export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/change-password" element={<ChangePasswordPage />} />

        {/* ===== System Root ===== */}
        <Route
          path="/system"
          element={
            <ProtectedRoute>
              <SystemRootLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<SystemDashboard />} />
          {/* Schools */}
          <Route path="schools" element={<SchoolsPage />} />
          <Route
            path="schools/onboarding"
            element={<OnboardingPipelinePage />}
          />
          <Route path="schools/at-risk" element={<AtRiskSchoolsPage />} />
          <Route path="schools/:id" element={<SchoolDetailPage />} />
          {/* Users */}
          <Route path="profile" element={<RootProfilePage />} />;
          <Route path="users" element={<UsersPage />} />
          <Route path="users" element={<UsersLayout />}>
            <Route index element={<AllUsersPage />} />
            <Route path="staff" element={<StaffUsersPage />} />
            <Route path="students" element={<StudentsUsersPage />} />
            <Route path="parents" element={<ParentsUsersPage />} />
          </Route>
          <Route path="users/:id" element={<UserDetailPage />} />
          <Route path="users/:id" element={<UserDetailPage />} />
          <Route path="administrators" element={<AdministratorsLayout />}>
            <Route index element={<SystemAdminsPage />} />
            <Route path="regional" element={<RegionalAdminsPage />} />
            <Route path="principals" element={<PrincipalsPage />} />
          </Route>
          ;{/* Administrators */}
          <Route path="administrators" element={<AdministratorsPage />} />
          <Route
            path="administrators/:id"
            element={<AdministratorDetailPage />}
          />
          {/* Regions */}
          <Route path="regions" element={<RegionsPage />} />
          {/* Compliance & Security */}
          <Route path="audit-logs" element={<AuditLogsPage />} />
          <Route path="roles" element={<RolesAccessPage />} />
          <Route path="security/failed-logins" element={<FailedLoginsPage />} />
          {/* Analytics */}
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="analytics/growth" element={<GrowthAnalyticsPage />} />
          {/* Platform */}
          <Route path="branding" element={<BrandingPage />} />
          <Route path="settings" element={<SystemSettingsPage />} />
        </Route>

        {/* Regional Admin */}
        <Route
          path="/regional"
          element={
            <RegionalProtectedRoute>
              <RegionalLayout />
            </RegionalProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<RegionalDashboard />} />
          <Route
            path="schools"
            element={
              <RegionalComingSoon
                title="Schools"
                description="Schools in your managed counties."
              />
            }
          />
          <Route
            path="principals"
            element={
              <RegionalComingSoon
                title="Principals"
                description="School admins in your counties."
              />
            }
          />
          <Route
            path="analytics"
            element={
              <RegionalComingSoon
                title="Analytics"
                description="County-scoped trends."
              />
            }
          />
          <Route path="settings" element={<RegionalSettingsPage />} />
          <Route
            path="help"
            element={
              <RegionalComingSoon
                title="Help"
                description="Regional operator guides."
              />
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
