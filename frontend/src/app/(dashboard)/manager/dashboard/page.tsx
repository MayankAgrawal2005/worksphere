"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  FolderKanban,
  Flag,
  Users,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import DashboardGuard from "@/components/layout/dashboard-guard";
import { useSession } from "@/features/auth/session-context";
import {
  getProjects,
  type ProjectItem,
} from "@/features/projects/project.service";

function ManagerDashboardContent() {
  const { activeOrganizationId } = useSession();
  const [projects, setProjects] = useState<ProjectItem[]>([]);

  const loadProjects = useCallback(async () => {
    if (!activeOrganizationId) return [] as ProjectItem[];
    const res = await getProjects(activeOrganizationId, { limit: 50 });
    return (res.data || []) as ProjectItem[];
  }, [activeOrganizationId]);

  useEffect(() => {
    if (!activeOrganizationId) return;
    let active = true;

    loadProjects()
      .then((list) => {
        if (active) setProjects(list);
      })
      .catch((err) => {
        console.error("Failed to fetch manager projects:", err);
      });

    return () => {
      active = false;
    };
  }, [activeOrganizationId, loadProjects]);

  const activeProjectsCount = projects.filter(
    (p) => p.status === "ACTIVE"
  ).length;
  const openMilestonesCount = projects.reduce(
    (acc, p) => acc + p.milestones.filter((m) => m.status === "OPEN").length,
    0
  );
  const completedMilestonesCount = projects.reduce(
    (acc, p) =>
      acc + p.milestones.filter((m) => m.status === "COMPLETED").length,
    0
  );

  const statistics = [
    {
      title: "My Projects",
      value: projects.length,
      icon: FolderKanban,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Active Projects",
      value: activeProjectsCount,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Open Milestones",
      value: openMilestonesCount,
      icon: Flag,
      color: "bg-orange-50 text-orange-600",
    },
    {
      title: "Completed Milestones",
      value: completedMilestonesCount,
      icon: Users,
      color: "bg-purple-50 text-purple-600",
    },
  ];

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl font-bold text-slate-900">Welcome, Manager!</h2>
        <p className="mt-1 text-sm text-slate-500">
          Plan projects, assign team members, and track project milestones.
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
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {item.value}
              </p>
            </div>
          );
        })}
      </section>

      <section className="grid gap-5 md:grid-cols-2">
        <Link
          href="/manager/projects"
          className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-300"
        >
          <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600">
            Manage Projects &amp; Milestones
          </h3>
          <p className="mt-2 text-sm text-slate-500">
            Create projects, assign members, and manage delivery milestones.
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600">
            Go to Projects
            <ArrowRight size={15} />
          </span>
        </Link>

        <Link
          href="/manager/teams"
          className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-300"
        >
          <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600">
            Manage Teams
          </h3>
          <p className="mt-2 text-sm text-slate-500">
            Create teams and organize members for project delivery.
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600">
            Go to Teams
            <ArrowRight size={15} />
          </span>
        </Link>
      </section>
    </div>
  );
}

export default function ManagerDashboard() {
  return (
    <DashboardGuard requiredRole="PROJECT_MANAGER">
      <DashboardShell title="Project Manager Dashboard" role="Project Manager">
        <ManagerDashboardContent />
      </DashboardShell>
    </DashboardGuard>
  );
}
