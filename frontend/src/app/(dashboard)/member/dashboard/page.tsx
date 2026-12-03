"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  FolderKanban,
  Flag,
  CheckCircle2,
  ListTodo,
  ArrowRight,
} from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import DashboardGuard from "@/components/layout/dashboard-guard";
import { useSession } from "@/features/auth/session-context";
import {
  getProjects,
  type ProjectItem,
} from "@/features/projects/project.service";
import { getMyTasks, type TaskItem } from "@/features/tasks/task.service";

function MemberDashboardContent() {
  const { activeOrganizationId } = useSession();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);

  const loadMemberData = useCallback(async () => {
    if (!activeOrganizationId) {
      return { projects: [] as ProjectItem[], tasks: [] as TaskItem[] };
    }
    const [projRes, taskRes] = await Promise.all([
      getProjects(activeOrganizationId, { limit: 50 }),
      getMyTasks(activeOrganizationId, { limit: 50 }),
    ]);

    return {
      projects: (projRes.data || []) as ProjectItem[],
      tasks: (taskRes.data || []) as TaskItem[],
    };
  }, [activeOrganizationId]);

  useEffect(() => {
    if (!activeOrganizationId) return;
    let active = true;

    loadMemberData()
      .then((res) => {
        if (!active) return;
        setProjects(res.projects);
        setTasks(res.tasks);
      })
      .catch((err) => {
        console.error("Failed to fetch member dashboard:", err);
      });

    return () => {
      active = false;
    };
  }, [activeOrganizationId, loadMemberData]);

  const activeProjectsCount = projects.filter(
    (p) => p.status === "ACTIVE"
  ).length;
  const openTasksCount = tasks.filter((t) => t.status !== "DONE").length;
  const openMilestonesCount = projects.reduce(
    (acc, p) => acc + p.milestones.filter((m) => m.status === "OPEN").length,
    0
  );

  const statistics = [
    {
      title: "Assigned Projects",
      value: projects.length,
      icon: FolderKanban,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "My Open Tasks",
      value: openTasksCount,
      icon: ListTodo,
      color: "bg-purple-50 text-purple-600",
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
  ];

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl font-bold text-slate-900">Welcome, Member!</h2>
        <p className="mt-1 text-sm text-slate-500">
          View your assigned projects and manage your assigned tasks.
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

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                My Assigned Projects
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Projects you belong to.
              </p>
            </div>
            <Link
              href="/member/projects"
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              View All
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="mt-4 space-y-2.5">
            {projects.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                No projects assigned to you yet.
              </p>
            ) : (
              projects.slice(0, 4).map((p) => (
                <Link
                  key={p.id}
                  href={`/member/projects/${p.id}`}
                  className="flex items-center justify-between rounded-lg border border-slate-200 p-3.5 transition hover:border-blue-300"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{p.name}</p>
                    <p className="text-xs text-slate-500">
                      {p.members.length} members &bull; {p.milestones.length}{" "}
                      milestones
                    </p>
                  </div>
                  <ArrowRight size={15} className="text-slate-400" />
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                My Recent Tasks
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Tasks currently assigned to you.
              </p>
            </div>
            <Link
              href="/member/tasks"
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Open Workspace
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="mt-4 space-y-2.5">
            {tasks.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                No tasks assigned to you yet.
              </p>
            ) : (
              tasks.slice(0, 4).map((t) => (
                <Link
                  key={t.id}
                  href="/member/tasks"
                  className="flex items-center justify-between rounded-lg border border-slate-200 p-3.5 transition hover:border-blue-300"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{t.title}</p>
                    <p className="text-xs text-slate-500">
                      {t.project.name} &bull; {t.status.replaceAll("_", " ")}
                    </p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                    {t.priority}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default function MemberDashboard() {
  return (
    <DashboardGuard requiredRole="MEMBER">
      <DashboardShell title="Member Dashboard" role="Organization Member">
        <MemberDashboardContent />
      </DashboardShell>
    </DashboardGuard>
  );
}
