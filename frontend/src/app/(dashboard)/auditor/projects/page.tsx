"use client";

import DashboardGuard from "@/components/layout/dashboard-guard";
import DashboardShell from "@/components/layout/dashboard-shell";
import ProjectsListPanel from "@/features/projects/components/projects-list-panel";

export default function AuditorProjectsPage() {
  return (
    <DashboardGuard requiredRole="AUDITOR">
      <DashboardShell title="Projects (Read-Only)" role="Auditor">
        <ProjectsListPanel
          baseDetailPath="/auditor/projects"
          canCreate={false}
          canDelete={false}
        />
      </DashboardShell>
    </DashboardGuard>
  );
}
