import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

import prisma from "../lib/prisma.js";
import { AppError } from "../lib/app-error.js";
import { buildPaginationMeta } from "../lib/pagination.js";
import type {
  Prisma,
  TaskPriority,
  TaskStatus,
} from "../generated/prisma/client.js";
import {
  findCallerMembershipInOrg,
  findMilestoneInProject,
  findProjectInOrg,
} from "../repositories/project.repository.js";
import {
  findActivityByProject,
  findActivityByTask,
  findMyTasksInOrg,
  findProjectMemberInOrg,
  findTaskInOrg,
  findTasksInProject,
} from "../repositories/task.repository.js";
import { MAX_ATTACHMENT_BYTES } from "../validations/task.validation.js";

const UPLOADS_ROOT = path.resolve(process.cwd(), "uploads");

const ensureProjectTaskAccess = async (params: {
  organizationId: string;
  projectId: string;
  userId: string;
  requireManage?: boolean;
  allowProjectMemberWrite?: boolean;
}) => {
  const [caller, project] = await Promise.all([
    findCallerMembershipInOrg(params.organizationId, params.userId),
    findProjectInOrg(params.organizationId, params.projectId),
  ]);

  if (!project) {
    throw new AppError(404, "Project not found");
  }

  if (!caller) {
    throw new AppError(403, "You do not have permission to access this project");
  }

  if (caller.role === "ORG_OWNER") {
    return { caller, project };
  }

  if (caller.role === "AUDITOR") {
    if (params.requireManage || params.allowProjectMemberWrite) {
      throw new AppError(403, "Auditors have read-only access");
    }
    return { caller, project };
  }

  const isProjectMember = project.members.some(
    (m) => m.membershipId === caller.id
  );

  if (!isProjectMember) {
    throw new AppError(
      403,
      "You are not assigned as a member of this project"
    );
  }

  if (params.requireManage && caller.role !== "PROJECT_MANAGER") {
    throw new AppError(
      403,
      "Only organization owners or project managers can perform this action"
    );
  }

  return { caller, project };
};

const ensureTaskReadAccess = async (params: {
  organizationId: string;
  taskId: string;
  userId: string;
}) => {
  const [caller, task] = await Promise.all([
    findCallerMembershipInOrg(params.organizationId, params.userId),
    findTaskInOrg(params.organizationId, params.taskId),
  ]);

  if (!task) {
    throw new AppError(404, "Task not found");
  }

  if (!caller) {
    throw new AppError(403, "You do not have permission to access this task");
  }

  if (caller.role === "ORG_OWNER" || caller.role === "AUDITOR") {
    return { caller, task };
  }

  const projectMember = await findProjectMemberInOrg(
    params.organizationId,
    task.projectId,
    caller.id
  );

  if (!projectMember) {
    throw new AppError(
      403,
      "You are not assigned as a member of this project"
    );
  }

  return { caller, task };
};

const validateAssigneeInProject = async (
  organizationId: string,
  projectId: string,
  assigneeMembershipId: string
) => {
  const member = await findProjectMemberInOrg(
    organizationId,
    projectId,
    assigneeMembershipId
  );

  if (!member) {
    throw new AppError(
      400,
      "Assignee must be an active member of this project"
    );
  }

  if (member.membership.role === "AUDITOR") {
    throw new AppError(400, "Read-only auditors cannot be assigned tasks");
  }

  return member;
};

export const listProjectTasks = async (params: {
  organizationId: string;
  projectId: string;
  userId: string;
  page: number;
  limit: number;
  skip: number;
  status?: TaskStatus | undefined;
  priority?: TaskPriority | undefined;
  assigneeMembershipId?: string | undefined;
  search?: string | undefined;
}) => {
  await ensureProjectTaskAccess({
    organizationId: params.organizationId,
    projectId: params.projectId,
    userId: params.userId,
  });

  const { tasks, total } = await findTasksInProject({
    organizationId: params.organizationId,
    projectId: params.projectId,
    skip: params.skip,
    take: params.limit,
    status: params.status,
    priority: params.priority,
    assigneeMembershipId: params.assigneeMembershipId,
    search: params.search,
  });

  return {
    tasks,
    meta: buildPaginationMeta(params.page, params.limit, total),
  };
};

export const listMyTasks = async (params: {
  organizationId: string;
  userId: string;
  page: number;
  limit: number;
  skip: number;
  status?: TaskStatus | undefined;
  priority?: TaskPriority | undefined;
}) => {
  const caller = await findCallerMembershipInOrg(
    params.organizationId,
    params.userId
  );

  if (!caller) {
    throw new AppError(
      403,
      "You do not have permission to access this organization"
    );
  }

  const { tasks, total } = await findMyTasksInOrg({
    organizationId: params.organizationId,
    membershipId: caller.id,
    skip: params.skip,
    take: params.limit,
    status: params.status,
    priority: params.priority,
  });

  return {
    tasks,
    meta: buildPaginationMeta(params.page, params.limit, total),
  };
};

export const getTaskById = async (params: {
  organizationId: string;
  taskId: string;
  userId: string;
}) => {
  const { task } = await ensureTaskReadAccess(params);
  return task;
};

export const createTask = async (params: {
  organizationId: string;
  projectId: string;
  userId: string;
  title: string;
  description?: string | undefined;
  priority: TaskPriority;
  milestoneId?: string | null | undefined;
  assigneeMembershipId?: string | null | undefined;
  dueDate?: string | null | undefined;
}) => {
  await ensureProjectTaskAccess({
    organizationId: params.organizationId,
    projectId: params.projectId,
    userId: params.userId,
    requireManage: true,
  });

  if (params.milestoneId) {
    const milestone = await findMilestoneInProject(
      params.organizationId,
      params.projectId,
      params.milestoneId
    );
    if (!milestone) {
      throw new AppError(
        400,
        "Selected milestone does not belong to this project"
      );
    }
  }

  if (params.assigneeMembershipId) {
    await validateAssigneeInProject(
      params.organizationId,
      params.projectId,
      params.assigneeMembershipId
    );
  }

  const created = await prisma.$transaction(async (tx) => {
    const task = await tx.task.create({
      data: {
        organizationId: params.organizationId,
        projectId: params.projectId,
        milestoneId: params.milestoneId ?? null,
        title: params.title,
        description: params.description ?? null,
        priority: params.priority,
        assigneeMembershipId: params.assigneeMembershipId ?? null,
        createdById: params.userId,
        dueDate: params.dueDate ? new Date(params.dueDate) : null,
      },
      select: { id: true },
    });

    await tx.activityLog.create({
      data: {
        organizationId: params.organizationId,
        projectId: params.projectId,
        taskId: task.id,
        actorUserId: params.userId,
        action: "TASK_CREATED",
        metadata: {
          title: params.title,
          priority: params.priority,
          assigneeMembershipId: params.assigneeMembershipId ?? null,
        },
      },
    });

    return task;
  });

  return await findTaskInOrg(params.organizationId, created.id);
};

export const updateTask = async (params: {
  organizationId: string;
  taskId: string;
  userId: string;
  version: number;
  title?: string | undefined;
  description?: string | null | undefined;
  status?: TaskStatus | undefined;
  priority?: TaskPriority | undefined;
  milestoneId?: string | null | undefined;
  dueDate?: string | null | undefined;
}) => {
  const { caller, task } = await ensureTaskReadAccess({
    organizationId: params.organizationId,
    taskId: params.taskId,
    userId: params.userId,
  });

  if (caller.role === "AUDITOR") {
    throw new AppError(403, "Auditors have read-only access");
  }

  if (caller.role === "MEMBER") {
    if (task.assigneeMembershipId !== caller.id) {
      throw new AppError(403, "You can only update tasks assigned to you");
    }

    const attemptedManagerFields =
      params.title !== undefined ||
      params.description !== undefined ||
      params.priority !== undefined ||
      params.milestoneId !== undefined ||
      params.dueDate !== undefined;

    if (attemptedManagerFields) {
      throw new AppError(
        403,
        "Members can only update the status of their assigned tasks"
      );
    }
  }

  if (params.milestoneId) {
    const milestone = await findMilestoneInProject(
      params.organizationId,
      task.projectId,
      params.milestoneId
    );
    if (!milestone) {
      throw new AppError(
        400,
        "Selected milestone does not belong to this project"
      );
    }
  }

  const updatedTask = await prisma.$transaction(async (tx) => {
    const result = await tx.task.updateMany({
      where: {
        id: task.id,
        organizationId: params.organizationId,
        version: params.version,
      },
      data: {
        ...(params.title !== undefined ? { title: params.title } : {}),
        ...(params.description !== undefined
          ? { description: params.description }
          : {}),
        ...(params.status !== undefined ? { status: params.status } : {}),
        ...(params.priority !== undefined ? { priority: params.priority } : {}),
        ...(params.milestoneId !== undefined
          ? { milestoneId: params.milestoneId }
          : {}),
        ...(params.dueDate !== undefined
          ? { dueDate: params.dueDate ? new Date(params.dueDate) : null }
          : {}),
        version: { increment: 1 },
      },
    });

    if (result.count !== 1) {
      const latest = await findTaskInOrg(params.organizationId, task.id, tx);
      throw new AppError(
        409,
        "Task was updated by another user. Reload the latest version and try again.",
        { currentTask: latest }
      );
    }

    const action =
      params.status !== undefined && params.status !== task.status
        ? "TASK_STATUS_CHANGED"
        : "TASK_UPDATED";

    await tx.activityLog.create({
      data: {
        organizationId: params.organizationId,
        projectId: task.projectId,
        taskId: task.id,
        actorUserId: params.userId,
        action,
        metadata: {
          fromStatus: task.status,
          toStatus: params.status ?? task.status,
        },
      },
    });

    return await findTaskInOrg(params.organizationId, task.id, tx);
  });

  return updatedTask;
};

export const assignTask = async (params: {
  organizationId: string;
  taskId: string;
  userId: string;
  version: number;
  assigneeMembershipId: string | null;
}) => {
  const { caller, task } = await ensureTaskReadAccess({
    organizationId: params.organizationId,
    taskId: params.taskId,
    userId: params.userId,
  });

  if (caller.role !== "ORG_OWNER" && caller.role !== "PROJECT_MANAGER") {
    throw new AppError(
      403,
      "Only organization owners or project managers can assign tasks"
    );
  }

  if (params.assigneeMembershipId) {
    await validateAssigneeInProject(
      params.organizationId,
      task.projectId,
      params.assigneeMembershipId
    );
  }

  return await prisma.$transaction(async (tx) => {
    const result = await tx.task.updateMany({
      where: {
        id: task.id,
        organizationId: params.organizationId,
        version: params.version,
      },
      data: {
        assigneeMembershipId: params.assigneeMembershipId,
        version: { increment: 1 },
      },
    });

    if (result.count !== 1) {
      const latest = await findTaskInOrg(params.organizationId, task.id, tx);
      throw new AppError(
        409,
        "Task was updated by another user. Reload the latest version and try again.",
        { currentTask: latest }
      );
    }

    await tx.activityLog.create({
      data: {
        organizationId: params.organizationId,
        projectId: task.projectId,
        taskId: task.id,
        actorUserId: params.userId,
        action: params.assigneeMembershipId
          ? "TASK_ASSIGNED"
          : "TASK_UNASSIGNED",
        metadata: {
          previousAssigneeId: task.assigneeMembershipId,
          newAssigneeId: params.assigneeMembershipId,
        },
      },
    });

    return await findTaskInOrg(params.organizationId, task.id, tx);
  });
};

export const deleteTask = async (params: {
  organizationId: string;
  taskId: string;
  userId: string;
}) => {
  const { caller, task } = await ensureTaskReadAccess(params);

  if (caller.role !== "ORG_OWNER" && caller.role !== "PROJECT_MANAGER") {
    throw new AppError(
      403,
      "Only organization owners or project managers can delete tasks"
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.task.delete({
      where: { id: task.id },
    });

    await tx.activityLog.create({
      data: {
        organizationId: params.organizationId,
        projectId: task.projectId,
        taskId: null,
        actorUserId: params.userId,
        action: "TASK_DELETED",
        metadata: {
          deletedTaskId: task.id,
          title: task.title,
        },
      },
    });
  });

  return { id: task.id };
};

export const createSubtask = async (params: {
  organizationId: string;
  taskId: string;
  userId: string;
  title: string;
}) => {
  const { caller, task } = await ensureTaskReadAccess(params);

  if (caller.role === "AUDITOR") {
    throw new AppError(403, "Auditors have read-only access");
  }

  if (
    caller.role === "MEMBER" &&
    task.assigneeMembershipId !== caller.id
  ) {
    throw new AppError(
      403,
      "Only managers or the assigned member can add subtasks"
    );
  }

  return await prisma.$transaction(async (tx) => {
    const subtask = await tx.subtask.create({
      data: {
        organizationId: params.organizationId,
        taskId: task.id,
        title: params.title,
        position: task.subtasks.length,
      },
    });

    await tx.activityLog.create({
      data: {
        organizationId: params.organizationId,
        projectId: task.projectId,
        taskId: task.id,
        actorUserId: params.userId,
        action: "SUBTASK_ADDED",
        metadata: { subtaskId: subtask.id, title: subtask.title },
      },
    });

    return subtask;
  });
};

export const updateSubtask = async (params: {
  organizationId: string;
  taskId: string;
  subtaskId: string;
  userId: string;
  title?: string | undefined;
  isCompleted?: boolean | undefined;
}) => {
  const { caller, task } = await ensureTaskReadAccess(params);

  if (caller.role === "AUDITOR") {
    throw new AppError(403, "Auditors have read-only access");
  }

  if (
    caller.role === "MEMBER" &&
    task.assigneeMembershipId !== caller.id
  ) {
    throw new AppError(
      403,
      "You can only update subtasks on tasks assigned to you"
    );
  }

  const existing = await prisma.subtask.findFirst({
    where: {
      id: params.subtaskId,
      taskId: task.id,
      organizationId: params.organizationId,
    },
  });

  if (!existing) {
    throw new AppError(404, "Subtask not found");
  }

  return await prisma.$transaction(async (tx) => {
    const updated = await tx.subtask.update({
      where: { id: existing.id },
      data: {
        ...(params.title !== undefined ? { title: params.title } : {}),
        ...(params.isCompleted !== undefined
          ? { isCompleted: params.isCompleted }
          : {}),
      },
    });

    await tx.activityLog.create({
      data: {
        organizationId: params.organizationId,
        projectId: task.projectId,
        taskId: task.id,
        actorUserId: params.userId,
        action: "SUBTASK_UPDATED",
        metadata: {
          subtaskId: updated.id,
          title: updated.title,
          isCompleted: updated.isCompleted,
        },
      },
    });

    return updated;
  });
};

export const deleteSubtask = async (params: {
  organizationId: string;
  taskId: string;
  subtaskId: string;
  userId: string;
}) => {
  const { caller, task } = await ensureTaskReadAccess(params);

  if (caller.role !== "ORG_OWNER" && caller.role !== "PROJECT_MANAGER") {
    throw new AppError(
      403,
      "Only organization owners or project managers can delete subtasks"
    );
  }

  const existing = await prisma.subtask.findFirst({
    where: {
      id: params.subtaskId,
      taskId: task.id,
      organizationId: params.organizationId,
    },
  });

  if (!existing) {
    throw new AppError(404, "Subtask not found");
  }

  await prisma.subtask.delete({ where: { id: existing.id } });
  return { id: existing.id };
};

export const createTaskComment = async (params: {
  organizationId: string;
  taskId: string;
  userId: string;
  body: string;
}) => {
  const { caller, task } = await ensureTaskReadAccess(params);

  if (caller.role === "AUDITOR") {
    throw new AppError(403, "Auditors cannot post comments");
  }

  return await prisma.$transaction(async (tx) => {
    const comment = await tx.taskComment.create({
      data: {
        organizationId: params.organizationId,
        taskId: task.id,
        authorMembershipId: caller.id,
        body: params.body,
      },
      select: {
        id: true,
        taskId: true,
        authorMembershipId: true,
        body: true,
        createdAt: true,
        updatedAt: true,
        author: {
          select: {
            id: true,
            role: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    await tx.activityLog.create({
      data: {
        organizationId: params.organizationId,
        projectId: task.projectId,
        taskId: task.id,
        actorUserId: params.userId,
        action: "COMMENT_ADDED",
        metadata: { commentId: comment.id },
      },
    });

    return comment;
  });
};

export const deleteTaskComment = async (params: {
  organizationId: string;
  taskId: string;
  commentId: string;
  userId: string;
}) => {
  const { caller, task } = await ensureTaskReadAccess(params);

  if (caller.role === "AUDITOR") {
    throw new AppError(403, "Auditors cannot delete comments");
  }

  const existing = await prisma.taskComment.findFirst({
    where: {
      id: params.commentId,
      taskId: task.id,
      organizationId: params.organizationId,
    },
  });

  if (!existing) {
    throw new AppError(404, "Comment not found");
  }

  const canDelete =
    caller.role === "ORG_OWNER" ||
    caller.role === "PROJECT_MANAGER" ||
    existing.authorMembershipId === caller.id;

  if (!canDelete) {
    throw new AppError(403, "You can only delete your own comments");
  }

  await prisma.taskComment.delete({ where: { id: existing.id } });
  return { id: existing.id };
};

export const uploadTaskAttachment = async (params: {
  organizationId: string;
  taskId: string;
  userId: string;
  fileName: string;
  mimeType: string;
  contentBase64: string;
}) => {
  const { caller, task } = await ensureTaskReadAccess(params);

  if (caller.role === "AUDITOR") {
    throw new AppError(403, "Auditors cannot upload attachments");
  }

  const cleanedBase64 = params.contentBase64.includes(",")
    ? params.contentBase64.split(",")[1] ?? ""
    : params.contentBase64;
  const buffer = Buffer.from(cleanedBase64, "base64");

  if (buffer.length === 0) {
    throw new AppError(400, "Attachment file cannot be empty");
  }

  if (buffer.length > MAX_ATTACHMENT_BYTES) {
    throw new AppError(400, "Attachment exceeds the 2 MB size limit");
  }

  const safeOriginalName = path.basename(params.fileName).replace(/[^\w.\-() ]+/g, "_");
  const safeStoredName = `${crypto.randomUUID()}-${safeOriginalName}`;
  const orgDir = path.join(UPLOADS_ROOT, params.organizationId);
  const fullPath = path.join(orgDir, safeStoredName);

  await fs.mkdir(orgDir, { recursive: true });
  await fs.writeFile(fullPath, buffer);

  try {
    return await prisma.$transaction(async (tx) => {
      const attachment = await tx.taskAttachment.create({
        data: {
          organizationId: params.organizationId,
          taskId: task.id,
          uploadedById: params.userId,
          fileName: safeOriginalName,
          mimeType: params.mimeType,
          sizeBytes: buffer.length,
          storagePath: path.join(params.organizationId, safeStoredName),
        },
        select: {
          id: true,
          taskId: true,
          fileName: true,
          mimeType: true,
          sizeBytes: true,
          createdAt: true,
          uploadedBy: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      await tx.activityLog.create({
        data: {
          organizationId: params.organizationId,
          projectId: task.projectId,
          taskId: task.id,
          actorUserId: params.userId,
          action: "ATTACHMENT_UPLOADED",
          metadata: {
            attachmentId: attachment.id,
            fileName: safeOriginalName,
          } as Prisma.InputJsonValue,
        },
      });

      return attachment;
    });
  } catch (err) {
    await fs.unlink(fullPath).catch(() => undefined);
    throw err;
  }
};

export const getTaskAttachmentDownload = async (params: {
  organizationId: string;
  taskId: string;
  attachmentId: string;
  userId: string;
}) => {
  const { task } = await ensureTaskReadAccess(params);

  const attachment = await prisma.taskAttachment.findFirst({
    where: {
      id: params.attachmentId,
      taskId: task.id,
      organizationId: params.organizationId,
    },
  });

  if (!attachment) {
    throw new AppError(404, "Attachment not found");
  }

  const fullPath = path.resolve(UPLOADS_ROOT, attachment.storagePath);
  if (!fullPath.startsWith(UPLOADS_ROOT)) {
    throw new AppError(400, "Invalid attachment path");
  }

  const fileBuffer = await fs.readFile(fullPath).catch(() => null);
  if (!fileBuffer) {
    throw new AppError(404, "Attachment file is missing from storage");
  }

  return {
    fileName: attachment.fileName,
    mimeType: attachment.mimeType,
    fileBuffer,
  };
};

export const deleteTaskAttachment = async (params: {
  organizationId: string;
  taskId: string;
  attachmentId: string;
  userId: string;
}) => {
  const { caller, task } = await ensureTaskReadAccess(params);

  if (caller.role === "AUDITOR") {
    throw new AppError(403, "Auditors cannot delete attachments");
  }

  const attachment = await prisma.taskAttachment.findFirst({
    where: {
      id: params.attachmentId,
      taskId: task.id,
      organizationId: params.organizationId,
    },
  });

  if (!attachment) {
    throw new AppError(404, "Attachment not found");
  }

  const canDelete =
    caller.role === "ORG_OWNER" ||
    caller.role === "PROJECT_MANAGER" ||
    attachment.uploadedById === params.userId;

  if (!canDelete) {
    throw new AppError(403, "You can only delete your own attachments");
  }

  await prisma.taskAttachment.delete({ where: { id: attachment.id } });

  const fullPath = path.resolve(UPLOADS_ROOT, attachment.storagePath);
  if (fullPath.startsWith(UPLOADS_ROOT)) {
    await fs.unlink(fullPath).catch(() => undefined);
  }

  return { id: attachment.id };
};

export const listProjectActivity = async (params: {
  organizationId: string;
  projectId: string;
  userId: string;
  page: number;
  limit: number;
  skip: number;
}) => {
  await ensureProjectTaskAccess({
    organizationId: params.organizationId,
    projectId: params.projectId,
    userId: params.userId,
  });

  const { logs, total } = await findActivityByProject({
    organizationId: params.organizationId,
    projectId: params.projectId,
    skip: params.skip,
    take: params.limit,
  });

  return {
    logs,
    meta: buildPaginationMeta(params.page, params.limit, total),
  };
};

export const listTaskActivity = async (params: {
  organizationId: string;
  taskId: string;
  userId: string;
  page: number;
  limit: number;
  skip: number;
}) => {
  await ensureTaskReadAccess({
    organizationId: params.organizationId,
    taskId: params.taskId,
    userId: params.userId,
  });

  const { logs, total } = await findActivityByTask({
    organizationId: params.organizationId,
    taskId: params.taskId,
    skip: params.skip,
    take: params.limit,
  });

  return {
    logs,
    meta: buildPaginationMeta(params.page, params.limit, total),
  };
};
