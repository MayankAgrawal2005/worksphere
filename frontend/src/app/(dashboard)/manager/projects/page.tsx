"use client";

import DashboardGuard from "@/components/layout/dashboard-guard";
import DashboardShell from "@/components/layout/dashboard-shell";
import ProjectsListPanel from "@/features/projects/components/projects-list-panel";

export default function ManagerProjectsPage() {
  return (
    <DashboardGuard requiredRole="PROJECT_MANAGER">
      <DashboardShell title="Projects" role="Project Manager">
        <ProjectsListPanel
          baseDetailPath="/manager/projects"
          canCreate={true}
          canDelete={false}
        />
      </DashboardShell>
    </DashboardGuard>
  );
}
