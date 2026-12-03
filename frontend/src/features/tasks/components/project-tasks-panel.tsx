"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  CheckSquare,
  ListTodo,
  MessageSquare,
  Plus,
  Trash2,
  User,
} from "lucide-react";
import { useSession } from "@/features/auth/session-context";
import { useAutoClearMessage } from "@/lib/use-auto-clear-message";
import type {
  MilestoneItem,
  ProjectMemberItem,
} from "@/features/projects/project.service";
import {
  createTask,
  deleteTask,
  getProjectActivity,
  getProjectTasks,
  type ActivityLogItem,
  type TaskItem,
  type TaskPriorityType,
  type TaskStatusType,
} from "../task.service";
import TaskDetailModal from "./task-detail-modal";

interface ProjectTasksPanelProps {
  projectId: string;
  projectMembers: ProjectMemberItem[];
  milestones: MilestoneItem[];
  canManage: boolean;
  isReadOnly?: boolean;
}

export default function ProjectTasksPanel({
  projectId,
  projectMembers,
  milestones,
  canManage,
  isReadOnly = false,
}: ProjectTasksPanelProps) {
  const { activeOrganizationId } = useSession();

  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [activity, setActivity] = useState<ActivityLogItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<TaskStatusType | "">("");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriorityType>("MEDIUM");
  const [milestoneId, setMilestoneId] = useState("");
  const [assigneeMembershipId, setAssigneeMembershipId] = useState("");
  const [dueDate, setDueDate] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const clearError = useCallback(() => setError(""), []);
  const clearMessage = useCallback(() => setMessage(""), []);
  useAutoClearMessage(error, clearError, 2000);
  useAutoClearMessage(message, clearMessage, 2000);

  const loadTasks = useCallback(async () => {
    if (!activeOrganizationId) {
      return { tasks: [] as TaskItem[], activity: [] as ActivityLogItem[] };
    }

    const [tasksRes, actRes] = await Promise.all([
      getProjectTasks(activeOrganizationId, projectId, {
        status: statusFilter,
        limit: 50,
      }),
      getProjectActivity(activeOrganizationId, projectId, 15),
    ]);

    return {
      tasks: (tasksRes.data || []) as TaskItem[],
      activity: (actRes.data || []) as ActivityLogItem[],
    };
  }, [activeOrganizationId, projectId, statusFilter]);

  useEffect(() => {
    if (!activeOrganizationId) return;
    let active = true;

    loadTasks()
      .then((res) => {
        if (!active) return;
        setTasks(res.tasks);
        setActivity(res.activity);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load tasks");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeOrganizationId, loadTasks]);

  const reload = async () => {
    const res = await loadTasks();
    setTasks(res.tasks);
    setActivity(res.activity);
  };

  const handleCreateTask = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!activeOrganizationId || title.trim().length < 2) return;

    try {
      setIsCreating(true);
      await createTask(activeOrganizationId, projectId, {
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        milestoneId: milestoneId || null,
        assigneeMembershipId: assigneeMembershipId || null,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      });
      setTitle("");
      setDescription("");
      setPriority("MEDIUM");
      setMilestoneId("");
      setAssigneeMembershipId("");
      setDueDate("");
      setMessage("Task created.");
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create task");
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!activeOrganizationId) return;
    try {
      await deleteTask(activeOrganizationId, taskId);
      setMessage("Task deleted.");
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete task");
    }
  };

  const assignableMembers = projectMembers.filter(
    (m) => m.orgRole !== "AUDITOR"
  );

  return (
    <div className="space-y-6">
      {canManage && !isReadOnly && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900">Create Task</h3>
          <p className="mt-1 text-sm text-slate-500">
            Create work items, set priorities, and assign them to project
            members.
          </p>

          <form onSubmit={handleCreateTask} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Task title"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
                required
              />

              <select
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value as TaskPriorityType)
                }
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
              >
                <option value="LOW">Low Priority</option>
                <option value="MEDIUM">Medium Priority</option>
                <option value="HIGH">High Priority</option>
                <option value="URGENT">Urgent Priority</option>
              </select>

              <select
                value={assigneeMembershipId}
                onChange={(e) => setAssigneeMembershipId(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
              >
                <option value="">Unassigned</option>
                {assignableMembers.map((pm) => (
                  <option key={pm.membershipId} value={pm.membershipId}>
                    {pm.user.name} ({pm.orgRole.replaceAll("_", " ")})
                  </option>
                ))}
              </select>

              <select
                value={milestoneId}
                onChange={(e) => setMilestoneId(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
              >
                <option value="">No Milestone</option>
                {milestones.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Task description (optional)"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 sm:col-span-2"
              />

              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
              />

              <button
                type="submit"
                disabled={isCreating}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                <Plus size={16} />
                {isCreating ? "Creating..." : "Add Task"}
              </button>
            </div>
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Project Tasks</h3>
            <p className="mt-1 text-sm text-slate-500">
              Click any task to open subtasks, comments, attachments, and
              history.
            </p>
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as TaskStatusType | "")
            }
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
          >
            <option value="">All Statuses</option>
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="IN_REVIEW">In Review</option>
            <option value="DONE">Done</option>
          </select>
        </div>

        <div className="mt-5 space-y-2.5">
          {isLoading ? (
            <p className="py-6 text-center text-sm text-slate-500">
              Loading tasks...
            </p>
          ) : tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-8 text-center">
              <ListTodo size={28} className="text-slate-300" />
              <p className="mt-2 text-sm font-medium text-slate-600">
                No tasks found
              </p>
            </div>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-blue-300"
              >
                <button
                  type="button"
                  onClick={() => setSelectedTaskId(task.id)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      {task.title}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                      {task.status.replaceAll("_", " ")}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        task.priority === "URGENT"
                          ? "bg-red-50 text-red-700"
                          : task.priority === "HIGH"
                            ? "bg-orange-50 text-orange-700"
                            : "bg-blue-50 text-blue-700"
                      }`}
                    >
                      {task.priority}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <User size={13} />
                      {task.assignee?.user.name || "Unassigned"}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CheckSquare size={13} />
                      {task.subtasks.filter((s) => s.isCompleted).length}/
                      {task.subtasks.length} subtasks
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageSquare size={13} />
                      {task.comments.length} comments
                    </span>
                    {task.milestone && <span>Milestone: {task.milestone.title}</span>}
                  </div>
                </button>

                {canManage && !isReadOnly && (
                  <button
                    type="button"
                    onClick={() => handleDeleteTask(task.id)}
                    aria-label={`Delete task ${task.title}`}
                    className="rounded-lg border border-red-200 bg-red-50 p-2 text-red-700 hover:bg-red-100"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-bold text-slate-900">Project Activity</h3>
        <div className="mt-3 space-y-2">
          {activity.length === 0 ? (
            <p className="text-xs text-slate-400">No project activity yet.</p>
          ) : (
            activity.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between border-b border-slate-100 py-1.5 text-xs last:border-none"
              >
                <span className="text-slate-700">
                  <strong>{log.actor.name}</strong> &mdash;{" "}
                  {log.action.replaceAll("_", " ")}
                </span>
                <span className="text-slate-400">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </div>
      </section>

      {selectedTaskId && activeOrganizationId && (
        <TaskDetailModal
          organizationId={activeOrganizationId}
          taskId={selectedTaskId}
          projectMembers={projectMembers}
          canManage={canManage}
          isReadOnly={isReadOnly}
          onClose={() => setSelectedTaskId(null)}
          onChanged={reload}
        />
      )}
    </div>
  );
}
