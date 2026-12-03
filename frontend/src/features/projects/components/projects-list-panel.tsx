"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  FolderKanban,
  Plus,
  Search,
  Trash2,
  Users,
  Flag,
  ArrowRight,
} from "lucide-react";
import { useSession } from "@/features/auth/session-context";
import { useAutoClearMessage } from "@/lib/use-auto-clear-message";
import {
  getOrganizationTeams,
  type TeamItem,
} from "@/features/teams/team.service";
import {
  createProject,
  deleteProject,
  getProjects,
  type ProjectItem,
  type ProjectStatusType,
} from "../project.service";

interface ProjectsListPanelProps {
  baseDetailPath: string;
  canCreate?: boolean;
  canDelete?: boolean;
}

export default function ProjectsListPanel({
  baseDetailPath,
  canCreate = false,
  canDelete = false,
}: ProjectsListPanelProps) {
  const { activeOrganizationId } = useSession();

  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [teams, setTeams] = useState<TeamItem[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProjectStatusType | "">("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [teamId, setTeamId] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const clearError = useCallback(() => setError(""), []);
  const clearMessage = useCallback(() => setMessage(""), []);
  useAutoClearMessage(error, clearError, 2000);
  useAutoClearMessage(message, clearMessage, 2000);

  const fetchProjectsData = useCallback(async () => {
    if (!activeOrganizationId) {
      return { projects: [] as ProjectItem[], teams: [] as TeamItem[] };
    }

    const [projRes, teamRes] = await Promise.all([
      getProjects(activeOrganizationId, {
        search: search.trim() || undefined,
        status: statusFilter,
        limit: 50,
      }),
      canCreate
        ? getOrganizationTeams(activeOrganizationId, { limit: 50 })
        : Promise.resolve({ data: [] }),
    ]);

    return {
      projects: (projRes.data || []) as ProjectItem[],
      teams: (teamRes.data || []) as TeamItem[],
    };
  }, [activeOrganizationId, search, statusFilter, canCreate]);

  useEffect(() => {
    if (!activeOrganizationId) return;
    let active = true;

    fetchProjectsData()
      .then((res) => {
        if (!active) return;
        setProjects(res.projects);
        setTeams(res.teams);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load projects"
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeOrganizationId, fetchProjectsData]);

  const reload = async () => {
    const res = await fetchProjectsData();
    setProjects(res.projects);
  };

  const handleCreate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!activeOrganizationId) return;

    if (name.trim().length < 2) {
      setError("Project name must be at least 2 characters.");
      return;
    }

    try {
      setIsCreating(true);
      setError("");
      setMessage("");
      await createProject(activeOrganizationId, {
        name: name.trim(),
        description: description.trim() || undefined,
        teamId: teamId || null,
      });
      setName("");
      setDescription("");
      setTeamId("");
      setMessage("Project created successfully.");
      await reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create project"
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async (projectId: string) => {
    if (!activeOrganizationId) return;
    try {
      setDeletingId(projectId);
      setError("");
      setMessage("");
      await deleteProject(activeOrganizationId, projectId);
      setMessage("Project deleted.");
      await reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete project"
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {canCreate && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900">Create Project</h3>
          <p className="mt-1 text-sm text-slate-500">
            Launch a new project and optionally link it to a team.
          </p>

          <form
            onSubmit={handleCreate}
            className="mt-4 grid gap-3 sm:grid-cols-4"
          >
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Project name"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
              required
            />

            <select
              value={teamId}
              onChange={(e) => setTeamId(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
            >
              <option value="">No linked team</option>
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description (optional)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
            />

            <button
              type="submit"
              disabled={isCreating}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              <Plus size={16} />
              {isCreating ? "Creating..." : "Create Project"}
            </button>
          </form>
        </section>
      )}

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
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Projects</h3>
            <p className="mt-1 text-sm text-slate-500">
              {canCreate
                ? "Select any project to manage members and milestones."
                : "Projects available for your role."}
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
                placeholder="Search projects..."
                className="rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as ProjectStatusType | "")
              }
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="ON_HOLD">On Hold</option>
              <option value="COMPLETED">Completed</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
        </div>

        <div className="mt-6">
          {isLoading ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Loading projects...
            </p>
          ) : projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-10 text-center">
              <FolderKanban size={34} className="text-slate-300" />
              <p className="mt-2 text-sm font-medium text-slate-600">
                No projects found
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 p-5 transition hover:border-slate-300"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-base font-bold text-slate-900">
                        {project.name}
                      </h4>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          project.status === "ACTIVE"
                            ? "bg-green-50 text-green-700"
                            : project.status === "COMPLETED"
                              ? "bg-blue-50 text-blue-700"
                              : project.status === "ON_HOLD"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {project.status.replaceAll("_", " ")}
                      </span>
                    </div>

                    {project.description && (
                      <p className="mt-2 text-sm text-slate-500">
                        {project.description}
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Users size={14} />
                        {project.members.length} members
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Flag size={14} />
                        {project.milestones.length} milestones
                      </span>
                      {project.team && (
                        <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                          Team: {project.team.name}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
                    <Link
                      href={`${baseDetailPath}/${project.id}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
                    >
                      Open Project
                      <ArrowRight size={15} />
                    </Link>

                    {canDelete && (
                      <button
                        type="button"
                        disabled={deletingId === project.id}
                        onClick={() => handleDelete(project.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                      >
                        <Trash2 size={13} />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
