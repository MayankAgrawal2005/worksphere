"use client";

import { useCallback, useEffect, useState } from "react";
import { useAutoClearMessage } from "@/lib/use-auto-clear-message";
import {
  Building2,
  Users,
  CheckCircle2,
  ShieldAlert,
  Mail,
  Search,
} from "lucide-react";

import DashboardShell from "@/components/layout/dashboard-shell";
import DashboardGuard from "@/components/layout/dashboard-guard";
import {
  getPlatformStats,
  getAdminOrganizations,
  updateOrganizationStatus,
  type PlatformStats,
  type AdminOrganizationItem,
} from "@/features/admin/admin.service";

function AdminDashboardContent() {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [organizations, setOrganizations] = useState<AdminOrganizationItem[]>(
    []
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "" | "ACTIVE" | "SUSPENDED"
  >("");
  const [isLoading, setIsLoading] = useState(true);
  const [updatingOrgId, setUpdatingOrgId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const clearError = useCallback(() => setError(""), []);
  useAutoClearMessage(error, clearError, 2000);

  const fetchAdminData = useCallback(async () => {
    const [statsRes, orgsRes] = await Promise.all([
      getPlatformStats(),
      getAdminOrganizations({
        search: search.trim() || undefined,
        status: statusFilter,
        limit: 50,
      }),
    ]);

    return {
      stats: statsRes.data as PlatformStats,
      organizations: orgsRes.data as AdminOrganizationItem[],
    };
  }, [search, statusFilter]);

  useEffect(() => {
    let active = true;

    fetchAdminData()
      .then((data) => {
        if (!active) return;
        setStats(data.stats);
        setOrganizations(data.organizations);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load platform data"
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchAdminData]);

  const handleToggleStatus = async (org: AdminOrganizationItem) => {
    const nextStatus = org.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    try {
      setUpdatingOrgId(org.id);
      setError("");
      await updateOrganizationStatus(org.id, nextStatus);
      const refreshed = await fetchAdminData();
      setStats(refreshed.stats);
      setOrganizations(refreshed.organizations);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update organization status"
      );
    } finally {
      setUpdatingOrgId(null);
    }
  };

  const statCards = [
    {
      title: "Total Organizations",
      value: stats?.totalOrganizations ?? "—",
      icon: Building2,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Active Organizations",
      value: stats?.activeOrganizations ?? "—",
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Suspended Organizations",
      value: stats?.suspendedOrganizations ?? "—",
      icon: ShieldAlert,
      color: "bg-red-50 text-red-600",
    },
    {
      title: "Total Users",
      value: stats?.totalUsers ?? "—",
      icon: Users,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Pending Invitations",
      value: stats?.pendingInvitations ?? "—",
      icon: Mail,
      color: "bg-orange-50 text-orange-600",
    },
  ];

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl font-bold text-slate-900">Welcome, Admin!</h2>
        <p className="mt-1 text-sm text-slate-500">
          Monitor tenants and manage organization access across WorkSphere.
        </p>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {statCards.map((item) => {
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

      <section
        id="organizations"
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Organizations</h3>
            <p className="mt-1 text-sm text-slate-500">
              All registered tenant workspaces and their status.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search organization..."
                className="rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as "" | "ACTIVE" | "SUSPENDED"
                )
              }
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="SUSPENDED">Suspended</option>
            </select>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto">
          {isLoading ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Loading organizations...
            </p>
          ) : organizations.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No organizations found.
            </p>
          ) : (
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">Organization</th>
                  <th className="py-3 pr-4">Primary Owner</th>
                  <th className="py-3 pr-4">Members</th>
                  <th className="py-3 pr-4">Pending Invites</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {organizations.map((org) => (
                  <tr key={org.id}>
                    <td className="py-3.5 pr-4 font-semibold text-slate-900">
                      {org.name}
                    </td>
                    <td className="py-3.5 pr-4 text-slate-600">
                      {org.owner ? (
                        <div>
                          <p className="font-medium text-slate-800">
                            {org.owner.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {org.owner.email}
                          </p>
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="py-3.5 pr-4 text-slate-700">
                      {org.activeMembersCount}
                    </td>
                    <td className="py-3.5 pr-4 text-slate-700">
                      {org.pendingInvitationsCount}
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          org.status === "ACTIVE"
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {org.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        disabled={updatingOrgId === org.id}
                        onClick={() => handleToggleStatus(org)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                          org.status === "ACTIVE"
                            ? "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                            : "border border-green-200 bg-green-50 text-green-700 hover:bg-green-100"
                        }`}
                      >
                        {updatingOrgId === org.id
                          ? "Updating..."
                          : org.status === "ACTIVE"
                            ? "Suspend"
                            : "Reactivate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <DashboardGuard requiredRole="PLATFORM_ADMIN">
      <DashboardShell title="Admin Dashboard" role="Platform Admin">
        <AdminDashboardContent />
      </DashboardShell>
    </DashboardGuard>
  );
}
