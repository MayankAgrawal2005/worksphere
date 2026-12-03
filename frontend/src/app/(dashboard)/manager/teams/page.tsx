"use client";

import DashboardGuard from "@/components/layout/dashboard-guard";
import DashboardShell from "@/components/layout/dashboard-shell";
import TeamsManagementPanel from "@/features/teams/components/teams-management-panel";

export default function ManagerTeamsPage() {
  return (
    <DashboardGuard requiredRole="PROJECT_MANAGER">
      <DashboardShell title="Teams" role="Project Manager">
        <TeamsManagementPanel canDeleteTeams={false} />
      </DashboardShell>
    </DashboardGuard>
  );
}
