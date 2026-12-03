"use client";

import { useCallback, useEffect, useState } from "react";
import { Building2, Users, Mail, Layers } from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import DashboardGuard from "@/components/layout/dashboard-guard";
import InviteMemberForm from "@/features/invitations/components/invite-member-form";
import MembersManagementPanel from "@/features/members/components/members-management-panel";
import TeamsManagementPanel from "@/features/teams/components/teams-management-panel";
import { useSession } from "@/features/auth/session-context";
import {
  getOrganizationOverview,
  type OrganizationOverview,
} from "@/features/members/member.service";

function OwnerDashboardContent() {
  const { activeOrganizationId } = useSession();
  const [overview, setOverview] = useState<OrganizationOverview | null>(null);

  const loadOverview = useCallback(async () => {
    if (!activeOrganizationId) return null;
    const res = await getOrganizationOverview(activeOrganizationId);
    return res.data as OrganizationOverview;
  }, [activeOrganizationId]);

  useEffect(() => {
    if (!activeOrganizationId) return;
    let active = true;

    loadOverview()
      .then((data) => {
        if (active && data) setOverview(data);
      })
      .catch((err) => {
        console.error("Failed to fetch overview:", err);
      });

    return () => {
      active = false;
    };
  }, [activeOrganizationId, loadOverview]);

  const refreshOverview = () => {
    loadOverview()
      .then((data) => {
        if (data) setOverview(data);
      })
      .catch(() => undefined);
  };

  const statistics = [
    {
      title: "Total Members",
      value: overview ? overview.totalMembers : "—",
      icon: Users,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Active Teams",
      value: overview ? overview.activeTeams : "—",
      icon: Layers,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Pending Invitations",
      value: overview ? overview.pendingInvitations : "—",
      icon: Mail,
      color: "bg-orange-50 text-orange-600",
    },
    {
      title: "Organization",
      value: overview ? overview.organization.name : "—",
      icon: Building2,
      color: "bg-green-50 text-green-600",
    },
  ];

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl font-bold text-slate-900">Welcome, Owner!</h2>
        <p className="mt-1 text-sm text-slate-500">
          Manage your organization&apos;s members, roles, teams, and invitations.
        </p>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-lg ${item.color}`}
              >
                <Icon size={22} />
              </div>

              <p className="mt-4 text-sm text-slate-500">{item.title}</p>
              <p className="mt-1 truncate text-xl font-bold text-slate-900">
                {item.value}
              </p>
            </div>
          );
        })}
      </section>

      <MembersManagementPanel onMembersChanged={refreshOverview} />

      <TeamsManagementPanel
        onTeamsChanged={refreshOverview}
        canDeleteTeams={true}
      />

      <InviteMemberForm />
    </div>
  );
}

export default function OwnerDashboard() {
  return (
    <DashboardGuard requiredRole="ORG_OWNER">
      <DashboardShell title="Owner Dashboard" role="Organization Owner">
        <OwnerDashboardContent />
      </DashboardShell>
    </DashboardGuard>
  );
}
