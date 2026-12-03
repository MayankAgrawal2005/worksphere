"use client";

import DashboardGuard from "@/components/layout/dashboard-guard";
import DashboardShell from "@/components/layout/dashboard-shell";
import TeamsManagementPanel from "@/features/teams/components/teams-management-panel";

export default function OwnerTeamsPage() {
  return (
    <DashboardGuard requiredRole="ORG_OWNER">
      <DashboardShell title="Teams" role="Organization Owner">
        <TeamsManagementPanel canDeleteTeams={true} />
      </DashboardShell>
    </DashboardGuard>
  );
}
