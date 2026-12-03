"use client";

import { use } from "react";
import DashboardGuard from "@/components/layout/dashboard-guard";
import DashboardShell from "@/components/layout/dashboard-shell";
import ProjectDetailPanel from "@/features/projects/components/project-detail-panel";

export default function AuditorProjectDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = use(params);

  return (
    <DashboardGuard requiredRole="AUDITOR">
      <DashboardShell title="Project Inspection" role="Auditor">
        <ProjectDetailPanel
          projectId={projectId}
          backHref="/auditor/projects"
          canManage={false}
          isReadOnly={true}
        />
      </DashboardShell>
    </DashboardGuard>
  );
}
