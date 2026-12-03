"use client";

import DashboardGuard from "@/components/layout/dashboard-guard";
import DashboardShell from "@/components/layout/dashboard-shell";
import MembersManagementPanel from "@/features/members/components/members-management-panel";

export default function OwnerMembersPage() {
  return (
    <DashboardGuard requiredRole="ORG_OWNER">
      <DashboardShell title="Members" role="Organization Owner">
        <MembersManagementPanel />
      </DashboardShell>
    </DashboardGuard>
  );
}
