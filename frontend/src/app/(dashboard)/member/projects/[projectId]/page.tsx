"use client";

import { use } from "react";
import DashboardGuard from "@/components/layout/dashboard-guard";
import DashboardShell from "@/components/layout/dashboard-shell";
import ProjectDetailPanel from "@/features/projects/components/project-detail-panel";

export default function MemberProjectDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = use(params);

  return (
    <DashboardGuard requiredRole="MEMBER">
      <DashboardShell title="Project Details" role="Organization Member">
        <ProjectDetailPanel
          projectId={projectId}
          backHref="/member/projects"
          canManage={false}
        />
      </DashboardShell>
    </DashboardGuard>
  );
}
