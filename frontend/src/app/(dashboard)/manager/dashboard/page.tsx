
import {
  FolderKanban,
  ListTodo,
  Clock,
  CheckCircle2,
  Inbox,
} from "lucide-react";

import DashboardShell from "@/components/layout/dashboard-shell";
import DashboardGuard from "@/components/layout/dashboard-guard";
const statistics = [
  {
    title: "Total Projects",
    icon: FolderKanban,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Total Tasks",
    icon: ListTodo,
    color: "bg-purple-50 text-purple-600",
  },
  {
    title: "Pending Tasks",
    icon: Clock,
    color: "bg-orange-50 text-orange-600",
  },
  {
    title: "Completed Tasks",
    icon: CheckCircle2,
    color: "bg-green-50 text-green-600",
  },
];

export default function ManagerDashboard() {
  return (
    <DashboardGuard requiredRole="PROJECT_MANAGER">
    <DashboardShell
      title="Project Manager Dashboard"
      role="Project Manager"
    >
      <div className="space-y-8">

        {/* Welcome Section */}
        <section>
          <h2 className="text-2xl font-bold text-slate-900">
            Welcome, Manager!
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Track your projects, manage tasks and monitor progress.
          </p>
        </section>

        {/* Statistics Cards */}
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

                <p className="mt-5 text-sm text-slate-500">
                  {item.title}
                </p>

                {/* Actual values will come from backend */}
                <div className="mt-2 h-9" />
              </div>
            );
          })}

        </section>

        {/* Projects and Tasks */}
        <section className="grid gap-6 xl:grid-cols-2">

          {/* Projects */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">

            <h3 className="text-lg font-bold text-slate-900">
              My Projects
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Projects assigned to you.
            </p>

            <div className="flex min-h-48 flex-col items-center justify-center text-center">
              <Inbox size={36} className="text-slate-300" />

              <p className="mt-3 text-sm font-medium text-slate-600">
                No projects available
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Your assigned projects will appear here.
              </p>
            </div>

          </div>

          {/* Tasks */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">

            <h3 className="text-lg font-bold text-slate-900">
              My Tasks
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Tasks that need your attention.
            </p>

            <div className="flex min-h-48 flex-col items-center justify-center text-center">
              <Inbox size={36} className="text-slate-300" />

              <p className="mt-3 text-sm font-medium text-slate-600">
                No tasks available
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Your tasks will appear here when available.
              </p>
            </div>

          </div>

        </section>

      </div>
    </DashboardShell>
    </DashboardGuard>
  );
}
