"use client";

import DashboardGuard from "@/components/layout/dashboard-guard";
import DashboardShell from "@/components/layout/dashboard-shell";
import MyTasksPanel from "@/features/tasks/components/my-tasks-panel";

export default function MemberTasksPage() {
  return (
    <DashboardGuard requiredRole="MEMBER">
      <DashboardShell title="My Tasks" role="Organization Member">
        <MyTasksPanel />
      </DashboardShell>
    </DashboardGuard>
  );
}
