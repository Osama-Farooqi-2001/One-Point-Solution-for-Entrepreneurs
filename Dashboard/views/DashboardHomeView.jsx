import React from "react";
import AdminDashboardHomeView from "./AdminDashboardHomeView";
import RoleDashboardHomeView from "./RoleDashboardHomeView";
import { isAdminRole } from "../constants/roles";

export default function DashboardHomeView({ auth, stats, onNavigate, navigateToView }) {
  if (isAdminRole(auth.role, auth.isSuperAdmin)) {
    return (
      <div className="flex min-h-0 w-full flex-1 flex-col">
        <AdminDashboardHomeView
          auth={auth}
          stats={stats}
          onNavigate={onNavigate}
          navigateToView={navigateToView}
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col">
      <RoleDashboardHomeView auth={auth} stats={stats} onNavigate={onNavigate} />
    </div>
  );
}
