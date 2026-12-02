
import {
  Building2,
  Users,
  FolderKanban,
  CheckCircle2,
  Inbox,
} from "lucide-react";

import DashboardShell from "@/components/layout/dashboard-shell";
import DashboardGuard from "@/components/layout/dashboard-guard";

const statistics = [
  {
    title: "Total Organizations",
    icon: Building2,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Total Users",
    icon: Users,
    color: "bg-purple-50 text-purple-600",
  },
  {
    title: "Total Projects",
    icon: FolderKanban,
    color: "bg-orange-50 text-orange-600",
  },
  {
    title: "Completed Projects",
    icon: CheckCircle2,
    color: "bg-green-50 text-green-600",
  },
];

export default function AdminDashboard() {
  return (
    <DashboardGuard requiredRole="PLATFORM_ADMIN">
      <DashboardShell
        title="Admin Dashboard"
        role="Platform Admin"
      >
        <div className="space-y-8">

          {/* Welcome Section */}
          <section>
            <h2 className="text-2xl font-bold text-slate-900">
              Welcome, Admin!
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Here's an overview of your WorkSphere platform.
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
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-lg ${item.color}`}
                    >
                      <Icon size={22} />
                    </div>
                  </div>

                  <p className="mt-5 text-sm text-slate-500">
                    {item.title}
                  </p>

                  {/* Actual value will come from backend */}
                  <div className="mt-2 h-9" />
                </div>
              );
            })}
          </section>

          {/* Platform Overview */}
          <section className="grid gap-6 xl:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-2">
              <h3 className="text-lg font-bold text-slate-900">
                Platform Overview
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Overall platform performance and statistics.
              </p>

              <div className="mt-8 flex min-h-48 flex-col items-center justify-center text-center">
                <Inbox size={36} className="text-slate-300" />

                <p className="mt-3 text-sm font-medium text-slate-600">
                  No overview data available
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Platform statistics will appear here when available.
                </p>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h3 className="text-lg font-bold text-slate-900">
                Recent Activity
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Latest platform updates.
              </p>

              <div className="flex min-h-48 flex-col items-center justify-center text-center">
                <Inbox size={36} className="text-slate-300" />

                <p className="mt-3 text-sm font-medium text-slate-600">
                  No recent activity
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Activities will appear here when available.
                </p>
              </div>
            </div>
          </section>

        </div>
      </DashboardShell>
    </DashboardGuard>
  );
}
