"use client";

import DashboardGuard from "@/components/layout/dashboard-guard";
import DashboardShell from "@/components/layout/dashboard-shell";
import ProjectsListPanel from "@/features/projects/components/projects-list-panel";

export default function OwnerProjectsPage() {
  return (
    <DashboardGuard requiredRole="ORG_OWNER">
      <DashboardShell title="Projects" role="Organization Owner">
        <ProjectsListPanel
          baseDetailPath="/owner/projects"
          canCreate={true}
          canDelete={true}
        />
      </DashboardShell>
    </DashboardGuard>
  );
}
