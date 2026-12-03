"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Users,
  Mail,
  Layers,
  FolderKanban,
  ListTodo,
  ArrowRight,
  UserPlus,
} from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import DashboardGuard from "@/components/layout/dashboard-guard";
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
      title: "Total Projects",
      value: overview ? overview.totalProjects : "—",
      icon: FolderKanban,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "Total Tasks",
      value: overview ? overview.totalTasks : "—",
      icon: ListTodo,
      color: "bg-cyan-50 text-cyan-600",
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

  const quickActions = [
    {
      title: "Manage Members",
      description:
        "View organization members, update roles, suspend access, or remove accounts.",
      href: "/owner/members",
      icon: Users,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Manage Teams",
      description:
        "Create functional teams and assign active organization members together.",
      href: "/owner/teams",
      icon: Layers,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Projects & Milestones",
      description:
        "Create projects, assign project leads/contributors, and track milestones.",
      href: "/owner/projects",
      icon: FolderKanban,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "Invitations",
      description:
        "Invite project managers, members, or auditors and manage pending invites.",
      href: "/owner/invitations",
      icon: UserPlus,
      color: "bg-orange-50 text-orange-600",
    },
  ];

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl font-bold text-slate-900">Welcome, Owner!</h2>
        <p className="mt-1 text-sm text-slate-500">
          Overview of your organization&apos;s workspace, teams, projects, and
          invitations.
        </p>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {quickActions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.href}
              href={action.href}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md"
            >
              <div>
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-lg ${action.color}`}
                >
                  <Icon size={22} />
                </div>

                <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-blue-600">
                  {action.title}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {action.description}
                </p>
              </div>

              <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600">
                Open
                <ArrowRight size={15} />
              </div>
            </Link>
          );
        })}
      </section>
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
