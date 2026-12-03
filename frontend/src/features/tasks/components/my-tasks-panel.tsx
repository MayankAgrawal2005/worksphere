"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckSquare, ListTodo, MessageSquare } from "lucide-react";
import { useSession } from "@/features/auth/session-context";
import { useAutoClearMessage } from "@/lib/use-auto-clear-message";
import {
  getMyTasks,
  type TaskItem,
  type TaskStatusType,
} from "../task.service";
import TaskDetailModal from "./task-detail-modal";

export default function MyTasksPanel() {
  const { activeOrganizationId } = useSession();

  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<TaskStatusType | "">("");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const clearError = useCallback(() => setError(""), []);
  useAutoClearMessage(error, clearError, 2000);

  const loadMyTasks = useCallback(async () => {
    if (!activeOrganizationId) return [] as TaskItem[];
    const res = await getMyTasks(activeOrganizationId, {
      status: statusFilter,
      limit: 50,
    });
    return (res.data || []) as TaskItem[];
  }, [activeOrganizationId, statusFilter]);

  useEffect(() => {
    if (!activeOrganizationId) return;
    let active = true;

    loadMyTasks()
      .then((list) => {
        if (!active) return;
        setTasks(list);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load your tasks"
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeOrganizationId, loadMyTasks]);

  const reload = async () => {
    const list = await loadMyTasks();
    setTasks(list);
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            My Assigned Tasks
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Open any assigned task to update status, complete subtasks, comment,
            or upload files.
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

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <div className="mt-5 space-y-2.5">
        {isLoading ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Loading tasks...
          </p>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-8 text-center">
            <ListTodo size={28} className="text-slate-300" />
            <p className="mt-2 text-sm font-medium text-slate-600">
              No tasks assigned to you yet
            </p>
          </div>
        ) : (
          tasks.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => setSelectedTaskId(task.id)}
              className="flex w-full flex-col rounded-xl border border-slate-200 p-4 text-left transition hover:border-blue-300"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-900">
                  {task.title}
                </span>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {task.status.replaceAll("_", " ")}
                  </span>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                    {task.priority}
                  </span>
                </div>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                <span>Project: {task.project.name}</span>
                <span className="inline-flex items-center gap-1">
                  <CheckSquare size={13} />
                  {task.subtasks.filter((s) => s.isCompleted).length}/
                  {task.subtasks.length} subtasks
                </span>
                <span className="inline-flex items-center gap-1">
                  <MessageSquare size={13} />
                  {task.comments.length} comments
                </span>
              </div>
            </button>
          ))
        )}
      </div>

      {selectedTaskId && activeOrganizationId && (
        <TaskDetailModal
          organizationId={activeOrganizationId}
          taskId={selectedTaskId}
          canManage={false}
          isReadOnly={false}
          onClose={() => setSelectedTaskId(null)}
          onChanged={reload}
        />
      )}
    </section>
  );
}
