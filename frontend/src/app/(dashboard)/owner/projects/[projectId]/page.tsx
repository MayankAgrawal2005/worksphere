"use client";

import { use } from "react";
import DashboardGuard from "@/components/layout/dashboard-guard";
import DashboardShell from "@/components/layout/dashboard-shell";
import ProjectDetailPanel from "@/features/projects/components/project-detail-panel";

export default function OwnerProjectDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = use(params);

  return (
    <DashboardGuard requiredRole="ORG_OWNER">
      <DashboardShell title="Project Workspace" role="Organization Owner">
        <ProjectDetailPanel
          projectId={projectId}
          backHref="/owner/projects"
          canManage={true}
        />
      </DashboardShell>
    </DashboardGuard>
  );
}
