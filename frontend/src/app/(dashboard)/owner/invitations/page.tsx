"use client";

import DashboardGuard from "@/components/layout/dashboard-guard";
import DashboardShell from "@/components/layout/dashboard-shell";
import InviteMemberForm from "@/features/invitations/components/invite-member-form";

export default function OwnerInvitationsPage() {
  return (
    <DashboardGuard requiredRole="ORG_OWNER">
      <DashboardShell title="Invitations" role="Organization Owner">
        <InviteMemberForm />
      </DashboardShell>
    </DashboardGuard>
  );
}
