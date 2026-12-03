"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Flag,
  Plus,
  Trash2,
  UserMinus,
  UserPlus,
} from "lucide-react";
import { useSession } from "@/features/auth/session-context";
import { useAutoClearMessage } from "@/lib/use-auto-clear-message";
import {
  getOrganizationMembers,
  type OrganizationMemberItem,
} from "@/features/members/member.service";
import {
  addProjectMember,
  createMilestone,
  deleteMilestone,
  getProjectById,
  removeProjectMember,
  updateMilestone,
  updateProject,
  type MilestoneItem,
  type ProjectItem,
  type ProjectMemberRoleType,
  type ProjectStatusType,
} from "../project.service";
import ProjectTasksPanel from "@/features/tasks/components/project-tasks-panel";

interface ProjectDetailPanelProps {
  projectId: string;
  backHref: string;
  canManage?: boolean;
  isReadOnly?: boolean;
}

export default function ProjectDetailPanel({
  projectId,
  backHref,
  canManage = false,
  isReadOnly = false,
}: ProjectDetailPanelProps) {
  const { activeOrganizationId } = useSession();

  const [project, setProject] = useState<ProjectItem | null>(null);
  const [orgMembers, setOrgMembers] = useState<OrganizationMemberItem[]>([]);

  const [selectedMembershipId, setSelectedMembershipId] = useState("");
  const [selectedProjectRole, setSelectedProjectRole] =
    useState<ProjectMemberRoleType>("CONTRIBUTOR");

  const [milestoneTitle, setMilestoneTitle] = useState("");
  const [milestoneDescription, setMilestoneDescription] = useState("");
  const [milestoneDueDate, setMilestoneDueDate] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const clearError = useCallback(() => setError(""), []);
  const clearMessage = useCallback(() => setMessage(""), []);
  useAutoClearMessage(error, clearError, 2000);
  useAutoClearMessage(message, clearMessage, 2000);

  const loadDetail = useCallback(async () => {
    if (!activeOrganizationId) {
      return { project: null as ProjectItem | null, orgMembers: [] as OrganizationMemberItem[] };
    }

    const [projRes, memRes] = await Promise.all([
      getProjectById(activeOrganizationId, projectId),
      canManage
        ? getOrganizationMembers(activeOrganizationId, {
            status: "ACTIVE",
            limit: 100,
          })
        : Promise.resolve({ data: [] }),
    ]);

    return {
      project: projRes.data as ProjectItem,
      orgMembers: (memRes.data || []) as OrganizationMemberItem[],
    };
  }, [activeOrganizationId, projectId, canManage]);

  useEffect(() => {
    if (!activeOrganizationId) return;
    let active = true;

    loadDetail()
      .then((res) => {
        if (!active) return;
        setProject(res.project);
        setOrgMembers(res.orgMembers);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load project"
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeOrganizationId, loadDetail]);

  const reload = async () => {
    const res = await loadDetail();
    setProject(res.project);
  };

  const handleStatusChange = async (status: ProjectStatusType) => {
    if (!activeOrganizationId || !project) return;
    try {
      setBusy(true);
      await updateProject(activeOrganizationId, project.id, { status });
      setMessage("Project status updated.");
      await reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update project status"
      );
    } finally {
      setBusy(false);
    }
  };

  const handleAssignMember = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!activeOrganizationId || !project || !selectedMembershipId) return;
    try {
      setBusy(true);
      await addProjectMember(activeOrganizationId, project.id, {
        membershipId: selectedMembershipId,
        projectRole: selectedProjectRole,
      });
      setSelectedMembershipId("");
      setMessage("Member assigned to project.");
      await reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to assign member"
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveMember = async (membershipId: string) => {
    if (!activeOrganizationId || !project) return;
    try {
      setBusy(true);
      await removeProjectMember(activeOrganizationId, project.id, membershipId);
      setMessage("Member removed from project.");
      await reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to remove member"
      );
    } finally {
      setBusy(false);
    }
  };

  const handleCreateMilestone = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!activeOrganizationId || !project) return;
    try {
      setBusy(true);
      await createMilestone(activeOrganizationId, project.id, {
        title: milestoneTitle.trim(),
        description: milestoneDescription.trim() || undefined,
        dueDate: milestoneDueDate
          ? new Date(milestoneDueDate).toISOString()
          : null,
      });
      setMilestoneTitle("");
      setMilestoneDescription("");
      setMilestoneDueDate("");
      setMessage("Milestone created.");
      await reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create milestone"
      );
    } finally {
      setBusy(false);
    }
  };

  const handleToggleMilestone = async (milestone: MilestoneItem) => {
    if (!activeOrganizationId || !project) return;
    const nextStatus = milestone.status === "OPEN" ? "COMPLETED" : "OPEN";
    try {
      setBusy(true);
      await updateMilestone(activeOrganizationId, project.id, milestone.id, {
        status: nextStatus,
      });
      setMessage("Milestone status updated.");
      await reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update milestone"
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteMilestone = async (milestoneId: string) => {
    if (!activeOrganizationId || !project) return;
    try {
      setBusy(true);
      await deleteMilestone(activeOrganizationId, project.id, milestoneId);
      setMessage("Milestone deleted.");
      await reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete milestone"
      );
    } finally {
      setBusy(false);
    }
  };

  if (isLoading) {
    return (
      <p className="py-10 text-center text-sm text-slate-500">
        Loading project workspace...
      </p>
    );
  }

  if (!project) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-center">
        <p className="text-sm text-red-600">
          {error || "Project could not be loaded."}
        </p>
        <Link
          href={backHref}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600"
        >
          <ArrowLeft size={15} />
          Back to Projects
        </Link>
      </div>
    );
  }

  const assignedIds = new Set(project.members.map((pm) => pm.membershipId));
  const unassignedMembers = orgMembers.filter((m) => !assignedIds.has(m.id));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to Projects
        </Link>

        {canManage && (
          <select
            aria-label="Project Status"
            disabled={busy}
            value={project.status}
            onChange={(e) =>
              handleStatusChange(e.target.value as ProjectStatusType)
            }
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 outline-none focus:border-blue-500"
          >
            <option value="ACTIVE">Active</option>
            <option value="ON_HOLD">On Hold</option>
            <option value="COMPLETED">Completed</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {message && (
        <p
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
        >
          {message}
        </p>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {project.name}
            </h2>
            {project.description && (
              <p className="mt-1 text-sm text-slate-500">
                {project.description}
              </p>
            )}
          </div>

          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {project.status.replaceAll("_", " ")}
          </span>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Project Members */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900">Project Members</h3>
          <p className="mt-1 text-sm text-slate-500">
            Assigned members and their project roles.
          </p>

          {canManage && (
            <form
              onSubmit={handleAssignMember}
              className="mt-4 flex flex-wrap items-center gap-2"
            >
              <select
                value={selectedMembershipId}
                onChange={(e) => setSelectedMembershipId(e.target.value)}
                className="min-w-48 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 outline-none focus:border-blue-500"
                required
              >
                <option value="">
                  {unassignedMembers.length > 0
                    ? "Select member..."
                    : "All org members assigned"}
                </option>
                {unassignedMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.role.replaceAll("_", " ")})
                  </option>
                ))}
              </select>

              <select
                value={selectedProjectRole}
                onChange={(e) =>
                  setSelectedProjectRole(
                    e.target.value as ProjectMemberRoleType
                  )
                }
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 outline-none focus:border-blue-500"
              >
                <option value="CONTRIBUTOR">Contributor</option>
                <option value="LEAD">Lead</option>
                <option value="VIEWER">Viewer</option>
              </select>

              <button
                type="submit"
                disabled={busy || unassignedMembers.length === 0}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                <UserPlus size={14} />
                Assign
              </button>
            </form>
          )}

          <div className="mt-4 space-y-2">
            {project.members.map((pm) => (
              <div
                key={pm.id}
                className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5 text-sm"
              >
                <div>
                  <p className="font-semibold text-slate-900">{pm.user.name}</p>
                  <p className="text-xs text-slate-500">
                    {pm.user.email} &bull; {pm.projectRole}
                  </p>
                </div>

                {canManage && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleRemoveMember(pm.membershipId)}
                    aria-label={`Remove ${pm.user.name}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                  >
                    <UserMinus size={15} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Milestones */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900">Milestones</h3>
          <p className="mt-1 text-sm text-slate-500">
            Track project phases and delivery deadlines.
          </p>

          {canManage && (
            <form onSubmit={handleCreateMilestone} className="mt-4 space-y-2.5">
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={milestoneTitle}
                  onChange={(e) => setMilestoneTitle(e.target.value)}
                  placeholder="Milestone title"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 outline-none focus:border-blue-500"
                  required
                />
                <input
                  type="date"
                  value={milestoneDueDate}
                  onChange={(e) => setMilestoneDueDate(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={milestoneDescription}
                  onChange={(e) => setMilestoneDescription(e.target.value)}
                  placeholder="Description (optional)"
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 outline-none focus:border-blue-500"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  <Plus size={14} />
                  Add
                </button>
              </div>
            </form>
          )}

          <div className="mt-4 space-y-2">
            {project.milestones.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 py-6 text-center">
                <Flag size={24} className="text-slate-300" />
                <p className="mt-1.5 text-xs text-slate-500">
                  No milestones created yet.
                </p>
              </div>
            ) : (
              project.milestones.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 p-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {m.status === "COMPLETED" ? (
                        <CheckCircle2 size={15} className="text-green-600" />
                      ) : (
                        <Clock size={15} className="text-amber-500" />
                      )}
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {m.title}
                      </p>
                    </div>
                    {m.description && (
                      <p className="mt-0.5 text-xs text-slate-500">
                        {m.description}
                      </p>
                    )}
                    {m.dueDate && (
                      <p className="mt-1 text-xs text-slate-400">
                        Due: {new Date(m.dueDate).toLocaleDateString()}
                      </p>
                    )}
                  </div>

                  {canManage && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleToggleMilestone(m)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                      >
                        {m.status === "OPEN" ? "Complete" : "Reopen"}
                      </button>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDeleteMilestone(m.id)}
                        aria-label={`Delete ${m.title}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <ProjectTasksPanel
        projectId={project.id}
        projectMembers={project.members}
        milestones={project.milestones}
        canManage={canManage}
        isReadOnly={isReadOnly}
      />
    </div>
  );
}
