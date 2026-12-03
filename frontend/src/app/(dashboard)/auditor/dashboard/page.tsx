"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  FolderKanban,
  Users,
  Flag,
  ArrowRight,
} from "lucide-react";
import DashboardGuard from "@/components/layout/dashboard-guard";
import DashboardShell from "@/components/layout/dashboard-shell";
import { useSession } from "@/features/auth/session-context";
import {
  getOrganizationOverview,
  type OrganizationOverview,
} from "@/features/members/member.service";
import {
  getProjects,
  type ProjectItem,
} from "@/features/projects/project.service";

function AuditorDashboardContent() {
  const { activeOrganizationId } = useSession();
  const [overview, setOverview] = useState<OrganizationOverview | null>(null);
  const [projects, setProjects] = useState<ProjectItem[]>([]);

  const loadAuditOverview = useCallback(async () => {
    if (!activeOrganizationId) {
      return {
        overview: null as OrganizationOverview | null,
        projects: [] as ProjectItem[],
      };
    }

    const [ovRes, projRes] = await Promise.all([
      getOrganizationOverview(activeOrganizationId),
      getProjects(activeOrganizationId, { limit: 50 }),
    ]);

    return {
      overview: ovRes.data as OrganizationOverview,
      projects: (projRes.data || []) as ProjectItem[],
    };
  }, [activeOrganizationId]);

  useEffect(() => {
    if (!activeOrganizationId) return;
    let active = true;

    loadAuditOverview()
      .then((res) => {
        if (!active) return;
        setOverview(res.overview);
        setProjects(res.projects);
      })
      .catch((err) => {
        console.error("Failed to fetch auditor overview:", err);
      });

    return () => {
      active = false;
    };
  }, [activeOrganizationId, loadAuditOverview]);

  const totalMilestones = projects.reduce(
    (acc, p) => acc + p.milestones.length,
    0
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome to WorkSphere!
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Read-only compliance overview of organization members, teams, and
          projects.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Organization Projects</p>
            <FolderKanban className="text-blue-600" size={22} />
          </div>
          <h2 className="mt-3 text-2xl font-bold text-slate-900">
            {overview ? overview.totalProjects : projects.length}
          </h2>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Tracked Milestones</p>
            <Flag className="text-purple-600" size={22} />
          </div>
          <h2 className="mt-3 text-2xl font-bold text-slate-900">
            {totalMilestones}
          </h2>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Active Members</p>
            <Users className="text-orange-600" size={22} />
          </div>
          <h2 className="mt-3 text-2xl font-bold text-slate-900">
            {overview ? overview.totalMembers : "—"}
          </h2>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Access Mode</p>
            <ShieldCheck className="text-green-600" size={22} />
          </div>
          <h2 className="mt-3 text-lg font-bold text-slate-900">Read-Only</h2>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Organization Projects (Read-Only)
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Inspect project rosters and milestone progress.
            </p>
          </div>
          <Link
            href="/auditor/projects"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            Inspect All
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="mt-4 space-y-2">
          {projects.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No projects created in this organization yet.
            </p>
          ) : (
            projects.slice(0, 5).map((p) => (
              <Link
                key={p.id}
                href={`/auditor/projects/${p.id}`}
                className="flex items-center justify-between rounded-lg border border-slate-200 p-3.5 transition hover:border-blue-300"
              >
                <div>
                  <p className="font-semibold text-slate-900">{p.name}</p>
                  <p className="text-xs text-slate-500">
                    Status: {p.status} &bull; {p.members.length} members &bull;{" "}
                    {p.milestones.length} milestones
                  </p>
                </div>
                <ArrowRight size={15} className="text-slate-400" />
              </Link>
            ))
          )}
        </div>
      </div>

      <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
        <h2 className="font-semibold text-blue-900">Auditor Access</h2>
        <p className="mt-1 text-sm text-blue-800">
          You have read-only access to organization projects and audit records.
          All write actions are disabled and enforced on the backend.
        </p>
      </div>
    </div>
  );
}

export default function AuditorDashboard() {
  return (
    <DashboardGuard requiredRole="AUDITOR">
      <DashboardShell title="Auditor Dashboard" role="Auditor">
        <AuditorDashboardContent />
      </DashboardShell>
    </DashboardGuard>
  );
}
