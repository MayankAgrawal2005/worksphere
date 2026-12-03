"use client";

import { use } from "react";
import DashboardGuard from "@/components/layout/dashboard-guard";
import DashboardShell from "@/components/layout/dashboard-shell";
import ProjectDetailPanel from "@/features/projects/components/project-detail-panel";

export default function ManagerProjectDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = use(params);

  return (
    <DashboardGuard requiredRole="PROJECT_MANAGER">
      <DashboardShell title="Project Workspace" role="Project Manager">
        <ProjectDetailPanel
          projectId={projectId}
          backHref="/manager/projects"
          canManage={true}
        />
      </DashboardShell>
    </DashboardGuard>
  );
}
