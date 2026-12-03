"use client";

import DashboardGuard from "@/components/layout/dashboard-guard";
import DashboardShell from "@/components/layout/dashboard-shell";
import ProjectsListPanel from "@/features/projects/components/projects-list-panel";

export default function MemberProjectsPage() {
  return (
    <DashboardGuard requiredRole="MEMBER">
      <DashboardShell title="My Projects" role="Organization Member">
        <ProjectsListPanel
          baseDetailPath="/member/projects"
          canCreate={false}
          canDelete={false}
        />
      </DashboardShell>
    </DashboardGuard>
  );
}
