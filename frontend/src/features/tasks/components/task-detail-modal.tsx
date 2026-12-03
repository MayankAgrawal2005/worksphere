"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  CheckSquare,
  Download,
  History,
  MessageSquare,
  Paperclip,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { ApiError } from "@/lib/api";
import { useAutoClearMessage } from "@/lib/use-auto-clear-message";
import { useSession } from "@/features/auth/session-context";
import type { ProjectMemberItem } from "@/features/projects/project.service";
import {
  assignTask,
  createSubtask,
  createTaskComment,
  deleteSubtask,
  deleteTaskAttachment,
  deleteTaskComment,
  getAttachmentDownloadUrl,
  getTaskActivity,
  getTaskById,
  updateSubtask,
  updateTask,
  uploadTaskAttachment,
  type ActivityLogItem,
  type TaskItem,
  type TaskPriorityType,
  type TaskStatusType,
} from "../task.service";

interface TaskDetailModalProps {
  organizationId: string;
  taskId: string;
  projectMembers?: ProjectMemberItem[];
  canManage: boolean;
  isReadOnly: boolean;
  onClose: () => void;
  onChanged: () => void;
}

export default function TaskDetailModal({
  organizationId,
  taskId,
  projectMembers = [],
  canManage,
  isReadOnly,
  onClose,
  onChanged,
}: TaskDetailModalProps) {
  const { user } = useSession();

  const [task, setTask] = useState<TaskItem | null>(null);
  const [activity, setActivity] = useState<ActivityLogItem[]>([]);
  const [subtaskTitle, setSubtaskTitle] = useState("");
  const [commentBody, setCommentBody] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [conflictPrompt, setConflictPrompt] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const clearError = useCallback(() => setError(""), []);
  const clearMessage = useCallback(() => setMessage(""), []);
  useAutoClearMessage(error, clearError, 2000);
  useAutoClearMessage(message, clearMessage, 2000);

  const loadTask = useCallback(async () => {
    const [taskRes, actRes] = await Promise.all([
      getTaskById(organizationId, taskId),
      getTaskActivity(organizationId, taskId, 20),
    ]);

    return {
      task: taskRes.data as TaskItem,
      activity: (actRes.data || []) as ActivityLogItem[],
    };
  }, [organizationId, taskId]);

  useEffect(() => {
    let active = true;

    loadTask()
      .then((res) => {
        if (!active) return;
        setTask(res.task);
        setActivity(res.activity);
        setConflictPrompt(false);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load task");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadTask]);

  const reload = async () => {
    const res = await loadTask();
    setTask(res.task);
    setActivity(res.activity);
    setConflictPrompt(false);
    onChanged();
  };

  const handleError = (err: unknown, fallback: string) => {
    if (err instanceof ApiError && err.status === 409) {
      setConflictPrompt(true);
      setError(err.message);
      return;
    }
    setError(err instanceof Error ? err.message : fallback);
  };

  const isAssignee = Boolean(task?.assignee?.user?.id === user?.id);
  const canUpdateStatus = !isReadOnly && (canManage || isAssignee);
  const canEditSubtasks = !isReadOnly && (canManage || isAssignee);
  const canComment = !isReadOnly;

  const handleStatusChange = async (status: TaskStatusType) => {
    if (!task) return;
    try {
      setBusy(true);
      await updateTask(organizationId, task.id, {
        version: task.version,
        status,
      });
      setMessage("Status updated.");
      await reload();
    } catch (err) {
      handleError(err, "Failed to update status");
    } finally {
      setBusy(false);
    }
  };

  const handlePriorityChange = async (priority: TaskPriorityType) => {
    if (!task) return;
    try {
      setBusy(true);
      await updateTask(organizationId, task.id, {
        version: task.version,
        priority,
      });
      setMessage("Priority updated.");
      await reload();
    } catch (err) {
      handleError(err, "Failed to update priority");
    } finally {
      setBusy(false);
    }
  };

  const handleAssigneeChange = async (assigneeMembershipId: string) => {
    if (!task) return;
    try {
      setBusy(true);
      await assignTask(organizationId, task.id, {
        version: task.version,
        assigneeMembershipId: assigneeMembershipId || null,
      });
      setMessage("Assignee updated.");
      await reload();
    } catch (err) {
      handleError(err, "Failed to assign task");
    } finally {
      setBusy(false);
    }
  };

  const handleAddSubtask = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!task || !subtaskTitle.trim()) return;
    try {
      setBusy(true);
      await createSubtask(organizationId, task.id, subtaskTitle.trim());
      setSubtaskTitle("");
      setMessage("Subtask added.");
      await reload();
    } catch (err) {
      handleError(err, "Failed to add subtask");
    } finally {
      setBusy(false);
    }
  };

  const handleToggleSubtask = async (
    subtaskId: string,
    isCompleted: boolean
  ) => {
    if (!task) return;
    try {
      setBusy(true);
      await updateSubtask(organizationId, task.id, subtaskId, {
        isCompleted: !isCompleted,
      });
      await reload();
    } catch (err) {
      handleError(err, "Failed to update subtask");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSubtask = async (subtaskId: string) => {
    if (!task) return;
    try {
      setBusy(true);
      await deleteSubtask(organizationId, task.id, subtaskId);
      setMessage("Subtask deleted.");
      await reload();
    } catch (err) {
      handleError(err, "Failed to delete subtask");
    } finally {
      setBusy(false);
    }
  };

  const handleAddComment = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!task || !commentBody.trim()) return;
    try {
      setBusy(true);
      await createTaskComment(organizationId, task.id, commentBody.trim());
      setCommentBody("");
      setMessage("Comment posted.");
      await reload();
    } catch (err) {
      handleError(err, "Failed to post comment");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!task) return;
    try {
      setBusy(true);
      await deleteTaskComment(organizationId, task.id, commentId);
      setMessage("Comment deleted.");
      await reload();
    } catch (err) {
      handleError(err, "Failed to delete comment");
    } finally {
      setBusy(false);
    }
  };

  const handleFileUpload = async (file: File | undefined) => {
    if (!task || !file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError("File exceeds 2 MB limit.");
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        setBusy(true);
        const contentBase64 = String(reader.result || "");
        await uploadTaskAttachment(organizationId, task.id, {
          fileName: file.name,
          mimeType: file.type || "text/plain",
          contentBase64,
        });
        setMessage("Attachment uploaded.");
        await reload();
      } catch (err) {
        handleError(err, "Failed to upload attachment");
      } finally {
        setBusy(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteAttachment = async (attachmentId: string) => {
    if (!task) return;
    try {
      setBusy(true);
      await deleteTaskAttachment(organizationId, task.id, attachmentId);
      setMessage("Attachment deleted.");
      await reload();
    } catch (err) {
      handleError(err, "Failed to delete attachment");
    } finally {
      setBusy(false);
    }
  };

  const assignableMembers = projectMembers.filter(
    (m) => m.orgRole !== "AUDITOR"
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              {task?.project.name || "Task Workspace"}{" "}
              {task ? `• Version v${task.version}` : ""}
            </p>
            <h3 className="mt-1 text-xl font-bold text-slate-900">
              {isLoading ? "Loading task..." : task?.title || "Task Details"}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close task modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        {conflictPrompt && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            <span>
              Someone else updated this task. Reload the latest version before
              saving changes.
            </span>
            <button
              type="button"
              onClick={reload}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
            >
              <RefreshCw size={13} />
              Reload Latest
            </button>
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        {message && (
          <p
            role="status"
            className="mt-3 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
          >
            {message}
          </p>
        )}

        {task && (
          <div className="mt-5 space-y-6">
            {task.description && (
              <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                {task.description}
              </p>
            )}

            {/* Status / Priority / Assignee */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-500">
                  Status
                </label>
                <select
                  disabled={!canUpdateStatus || busy}
                  value={task.status}
                  onChange={(e) =>
                    handleStatusChange(e.target.value as TaskStatusType)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 disabled:bg-slate-100"
                >
                  <option value="TODO">To Do</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="IN_REVIEW">In Review</option>
                  <option value="DONE">Done</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-500">
                  Priority
                </label>
                <select
                  disabled={!canManage || isReadOnly || busy}
                  value={task.priority}
                  onChange={(e) =>
                    handlePriorityChange(e.target.value as TaskPriorityType)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 disabled:bg-slate-100"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-500">
                  Assignee
                </label>
                {canManage && !isReadOnly && assignableMembers.length > 0 ? (
                  <select
                    disabled={busy}
                    value={task.assigneeMembershipId ?? ""}
                    onChange={(e) => handleAssigneeChange(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
                  >
                    <option value="">Unassigned</option>
                    {assignableMembers.map((pm) => (
                      <option key={pm.membershipId} value={pm.membershipId}>
                        {pm.user.name} ({pm.orgRole.replaceAll("_", " ")})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                    {task.assignee?.user.name || "Unassigned"}
                  </div>
                )}
              </div>
            </div>

            {/* Subtasks */}
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-2">
                <CheckSquare size={17} className="text-blue-600" />
                <h4 className="text-sm font-bold text-slate-900">
                  Subtasks (
                  {task.subtasks.filter((s) => s.isCompleted).length}/
                  {task.subtasks.length})
                </h4>
              </div>

              {canEditSubtasks && (
                <form onSubmit={handleAddSubtask} className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={subtaskTitle}
                    onChange={(e) => setSubtaskTitle(e.target.value)}
                    placeholder="Add subtask..."
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    <Plus size={13} />
                    Add
                  </button>
                </form>
              )}

              <div className="mt-3 space-y-1.5">
                {task.subtasks.length === 0 ? (
                  <p className="text-xs text-slate-400">No subtasks yet.</p>
                ) : (
                  task.subtasks.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                    >
                      <label className="flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          disabled={!canEditSubtasks || busy}
                          checked={s.isCompleted}
                          onChange={() =>
                            handleToggleSubtask(s.id, s.isCompleted)
                          }
                          className="h-4 w-4 accent-blue-600"
                        />
                        <span
                          className={
                            s.isCompleted
                              ? "text-slate-400 line-through"
                              : "text-slate-800"
                          }
                        >
                          {s.title}
                        </span>
                      </label>

                      {canManage && !isReadOnly && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDeleteSubtask(s.id)}
                          aria-label={`Delete subtask ${s.title}`}
                          className="text-slate-400 hover:text-red-600"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Attachments */}
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Paperclip size={17} className="text-purple-600" />
                  <h4 className="text-sm font-bold text-slate-900">
                    Attachments ({task.attachments.length})
                  </h4>
                </div>

                {!isReadOnly && (
                  <label className="cursor-pointer rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    Upload File
                    <input
                      type="file"
                      accept=".png,.jpg,.jpeg,.webp,.pdf,.txt,.csv,.json"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e.target.files?.[0])}
                    />
                  </label>
                )}
              </div>

              <div className="mt-3 space-y-1.5">
                {task.attachments.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    No files attached yet (max 2 MB: PNG, JPG, PDF, TXT, CSV,
                    JSON).
                  </p>
                ) : (
                  task.attachments.map((att) => (
                    <div
                      key={att.id}
                      className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-800">
                          {att.fileName}
                        </p>
                        <p className="text-slate-400">
                          {(att.sizeBytes / 1024).toFixed(1)} KB &bull;{" "}
                          {att.uploadedBy.name}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={getAttachmentDownloadUrl(
                            organizationId,
                            task.id,
                            att.id
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-slate-700 hover:bg-slate-100"
                        >
                          <Download size={12} />
                          Download
                        </a>

                        {(canManage || att.uploadedBy.id === user?.id) &&
                          !isReadOnly && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleDeleteAttachment(att.id)}
                              className="text-slate-400 hover:text-red-600"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Comments */}
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-2">
                <MessageSquare size={17} className="text-green-600" />
                <h4 className="text-sm font-bold text-slate-900">
                  Comments ({task.comments.length})
                </h4>
              </div>

              {canComment && (
                <form onSubmit={handleAddComment} className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={commentBody}
                    onChange={(e) => setCommentBody(e.target.value)}
                    placeholder="Write a comment..."
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    Post
                  </button>
                </form>
              )}

              <div className="mt-3 space-y-2">
                {task.comments.length === 0 ? (
                  <p className="text-xs text-slate-400">No comments yet.</p>
                ) : (
                  task.comments.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-800">
                          {c.author.user.name} (
                          {c.author.role.replaceAll("_", " ")})
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400">
                            {new Date(c.createdAt).toLocaleString()}
                          </span>
                          {(canManage || c.author.user.id === user?.id) &&
                            !isReadOnly && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleDeleteComment(c.id)}
                                className="text-slate-400 hover:text-red-600"
                              >
                                <Trash2 size={12} />
                              </button>
                            )}
                        </div>
                      </div>
                      <p className="mt-1 text-slate-700">{c.body}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Activity Timeline */}
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-2">
                <History size={17} className="text-orange-600" />
                <h4 className="text-sm font-bold text-slate-900">
                  Activity Timeline
                </h4>
              </div>

              <div className="mt-3 space-y-1.5">
                {activity.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    No activity recorded yet.
                  </p>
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
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
