import type { Request, Response, NextFunction } from "express";
import { parsePagination } from "../lib/pagination.js";
import { AppError } from "../lib/app-error.js";
import {
  assignTaskSchema,
  createCommentSchema,
  createSubtaskSchema,
  createTaskSchema,
  updateSubtaskSchema,
  updateTaskSchema,
  uploadAttachmentSchema,
} from "../validations/task.validation.js";
import {
  assignTask,
  createSubtask,
  createTask,
  createTaskComment,
  deleteSubtask,
  deleteTask,
  deleteTaskAttachment,
  deleteTaskComment,
  getTaskAttachmentDownload,
  getTaskById,
  listMyTasks,
  listProjectActivity,
  listProjectTasks,
  listTaskActivity,
  updateSubtask,
  updateTask,
  uploadTaskAttachment,
} from "../services/task.service.js";
import type { TaskPriority, TaskStatus } from "../generated/prisma/client.js";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const VALID_STATUSES = new Set<TaskStatus>([
  "TODO",
  "IN_PROGRESS",
  "IN_REVIEW",
  "DONE",
]);

const VALID_PRIORITIES = new Set<TaskPriority>([
  "LOW",
  "MEDIUM",
  "HIGH",
  "URGENT",
]);

const assertUuid = (val: unknown, label: string): string => {
  if (typeof val !== "string" || !UUID_REGEX.test(val)) {
    throw new AppError(400, `Valid ${label} is required`);
  }
  return val;
};

export const listProjectTasksController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const organizationId = assertUuid(req.params.organizationId, "organization ID");
    const projectId = assertUuid(req.params.projectId, "project ID");
    const userId = req.user?.userId;
    if (!userId) throw new AppError(401, "Authentication required");

    const { page, limit, skip } = parsePagination(
      req.query as Record<string, unknown>
    );
    const status =
      typeof req.query.status === "string" &&
      VALID_STATUSES.has(req.query.status as TaskStatus)
        ? (req.query.status as TaskStatus)
        : undefined;
    const priority =
      typeof req.query.priority === "string" &&
      VALID_PRIORITIES.has(req.query.priority as TaskPriority)
        ? (req.query.priority as TaskPriority)
        : undefined;
    const assigneeMembershipId =
      typeof req.query.assigneeMembershipId === "string" &&
      UUID_REGEX.test(req.query.assigneeMembershipId)
        ? req.query.assigneeMembershipId
        : undefined;
    const search =
      typeof req.query.search === "string" && req.query.search.trim()
        ? req.query.search.trim()
        : undefined;

    const result = await listProjectTasks({
      organizationId,
      projectId,
      userId,
      page,
      limit,
      skip,
      status,
      priority,
      assigneeMembershipId,
      search,
    });

    return res.status(200).json({
      success: true,
      message: "Tasks fetched successfully",
      data: result.tasks,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const listMyTasksController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const organizationId = assertUuid(req.params.organizationId, "organization ID");
    const userId = req.user?.userId;
    if (!userId) throw new AppError(401, "Authentication required");

    const { page, limit, skip } = parsePagination(
      req.query as Record<string, unknown>
    );
    const status =
      typeof req.query.status === "string" &&
      VALID_STATUSES.has(req.query.status as TaskStatus)
        ? (req.query.status as TaskStatus)
        : undefined;
    const priority =
      typeof req.query.priority === "string" &&
      VALID_PRIORITIES.has(req.query.priority as TaskPriority)
        ? (req.query.priority as TaskPriority)
        : undefined;

    const result = await listMyTasks({
      organizationId,
      userId,
      page,
      limit,
      skip,
      status,
      priority,
    });

    return res.status(200).json({
      success: true,
      message: "Assigned tasks fetched successfully",
      data: result.tasks,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const getTaskByIdController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const organizationId = assertUuid(req.params.organizationId, "organization ID");
    const taskId = assertUuid(req.params.taskId, "task ID");
    const userId = req.user?.userId;
    if (!userId) throw new AppError(401, "Authentication required");

    const task = await getTaskById({ organizationId, taskId, userId });

    return res.status(200).json({
      success: true,
      message: "Task fetched successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

export const createTaskController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const organizationId = assertUuid(req.params.organizationId, "organization ID");
    const projectId = assertUuid(req.params.projectId, "project ID");
    const userId = req.user?.userId;
    if (!userId) throw new AppError(401, "Authentication required");

    const data = createTaskSchema.parse(req.body);
    const task = await createTask({
      organizationId,
      projectId,
      userId,
      title: data.title,
      description: data.description,
      priority: data.priority,
      milestoneId: data.milestoneId,
      assigneeMembershipId: data.assigneeMembershipId,
      dueDate: data.dueDate,
    });

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

export const updateTaskController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const organizationId = assertUuid(req.params.organizationId, "organization ID");
    const taskId = assertUuid(req.params.taskId, "task ID");
    const userId = req.user?.userId;
    if (!userId) throw new AppError(401, "Authentication required");

    const data = updateTaskSchema.parse(req.body);
    const task = await updateTask({
      organizationId,
      taskId,
      userId,
      version: data.version,
      title: data.title,
      description: data.description,
      status: data.status,
      priority: data.priority,
      milestoneId: data.milestoneId,
      dueDate: data.dueDate,
    });

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

export const assignTaskController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const organizationId = assertUuid(req.params.organizationId, "organization ID");
    const taskId = assertUuid(req.params.taskId, "task ID");
    const userId = req.user?.userId;
    if (!userId) throw new AppError(401, "Authentication required");

    const data = assignTaskSchema.parse(req.body);
    const task = await assignTask({
      organizationId,
      taskId,
      userId,
      version: data.version,
      assigneeMembershipId: data.assigneeMembershipId,
    });

    return res.status(200).json({
      success: true,
      message: "Task assignment updated successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTaskController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const organizationId = assertUuid(req.params.organizationId, "organization ID");
    const taskId = assertUuid(req.params.taskId, "task ID");
    const userId = req.user?.userId;
    if (!userId) throw new AppError(401, "Authentication required");

    const result = await deleteTask({ organizationId, taskId, userId });

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const createSubtaskController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const organizationId = assertUuid(req.params.organizationId, "organization ID");
    const taskId = assertUuid(req.params.taskId, "task ID");
    const userId = req.user?.userId;
    if (!userId) throw new AppError(401, "Authentication required");

    const { title } = createSubtaskSchema.parse(req.body);
    const subtask = await createSubtask({
      organizationId,
      taskId,
      userId,
      title,
    });

    return res.status(201).json({
      success: true,
      message: "Subtask added successfully",
      data: subtask,
    });
  } catch (error) {
    next(error);
  }
};

export const updateSubtaskController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const organizationId = assertUuid(req.params.organizationId, "organization ID");
    const taskId = assertUuid(req.params.taskId, "task ID");
    const subtaskId = assertUuid(req.params.subtaskId, "subtask ID");
    const userId = req.user?.userId;
    if (!userId) throw new AppError(401, "Authentication required");

    const data = updateSubtaskSchema.parse(req.body);
    const subtask = await updateSubtask({
      organizationId,
      taskId,
      subtaskId,
      userId,
      title: data.title,
      isCompleted: data.isCompleted,
    });

    return res.status(200).json({
      success: true,
      message: "Subtask updated successfully",
      data: subtask,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteSubtaskController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const organizationId = assertUuid(req.params.organizationId, "organization ID");
    const taskId = assertUuid(req.params.taskId, "task ID");
    const subtaskId = assertUuid(req.params.subtaskId, "subtask ID");
    const userId = req.user?.userId;
    if (!userId) throw new AppError(401, "Authentication required");

    const result = await deleteSubtask({
      organizationId,
      taskId,
      subtaskId,
      userId,
    });

    return res.status(200).json({
      success: true,
      message: "Subtask deleted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const createTaskCommentController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const organizationId = assertUuid(req.params.organizationId, "organization ID");
    const taskId = assertUuid(req.params.taskId, "task ID");
    const userId = req.user?.userId;
    if (!userId) throw new AppError(401, "Authentication required");

    const { body } = createCommentSchema.parse(req.body);
    const comment = await createTaskComment({
      organizationId,
      taskId,
      userId,
      body,
    });

    return res.status(201).json({
      success: true,
      message: "Comment posted successfully",
      data: comment,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTaskCommentController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const organizationId = assertUuid(req.params.organizationId, "organization ID");
    const taskId = assertUuid(req.params.taskId, "task ID");
    const commentId = assertUuid(req.params.commentId, "comment ID");
    const userId = req.user?.userId;
    if (!userId) throw new AppError(401, "Authentication required");

    const result = await deleteTaskComment({
      organizationId,
      taskId,
      commentId,
      userId,
    });

    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const uploadTaskAttachmentController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const organizationId = assertUuid(req.params.organizationId, "organization ID");
    const taskId = assertUuid(req.params.taskId, "task ID");
    const userId = req.user?.userId;
    if (!userId) throw new AppError(401, "Authentication required");

    const data = uploadAttachmentSchema.parse(req.body);
    const attachment = await uploadTaskAttachment({
      organizationId,
      taskId,
      userId,
      fileName: data.fileName,
      mimeType: data.mimeType,
      contentBase64: data.contentBase64,
    });

    return res.status(201).json({
      success: true,
      message: "Attachment uploaded successfully",
      data: attachment,
    });
  } catch (error) {
    next(error);
  }
};

export const downloadTaskAttachmentController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const organizationId = assertUuid(req.params.organizationId, "organization ID");
    const taskId = assertUuid(req.params.taskId, "task ID");
    const attachmentId = assertUuid(req.params.attachmentId, "attachment ID");
    const userId = req.user?.userId;
    if (!userId) throw new AppError(401, "Authentication required");

    const file = await getTaskAttachmentDownload({
      organizationId,
      taskId,
      attachmentId,
      userId,
    });

    res.setHeader("Content-Type", file.mimeType);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${file.fileName.replace(/"/g, "")}"`
    );
    return res.status(200).send(file.fileBuffer);
  } catch (error) {
    next(error);
  }
};

export const deleteTaskAttachmentController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const organizationId = assertUuid(req.params.organizationId, "organization ID");
    const taskId = assertUuid(req.params.taskId, "task ID");
    const attachmentId = assertUuid(req.params.attachmentId, "attachment ID");
    const userId = req.user?.userId;
    if (!userId) throw new AppError(401, "Authentication required");

    const result = await deleteTaskAttachment({
      organizationId,
      taskId,
      attachmentId,
      userId,
    });

    return res.status(200).json({
      success: true,
      message: "Attachment deleted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const listProjectActivityController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const organizationId = assertUuid(req.params.organizationId, "organization ID");
    const projectId = assertUuid(req.params.projectId, "project ID");
    const userId = req.user?.userId;
    if (!userId) throw new AppError(401, "Authentication required");

    const { page, limit, skip } = parsePagination(
      req.query as Record<string, unknown>
    );

    const result = await listProjectActivity({
      organizationId,
      projectId,
      userId,
      page,
      limit,
      skip,
    });

    return res.status(200).json({
      success: true,
      message: "Project activity fetched successfully",
      data: result.logs,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const listTaskActivityController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const organizationId = assertUuid(req.params.organizationId, "organization ID");
    const taskId = assertUuid(req.params.taskId, "task ID");
    const userId = req.user?.userId;
    if (!userId) throw new AppError(401, "Authentication required");

    const { page, limit, skip } = parsePagination(
      req.query as Record<string, unknown>
    );

    const result = await listTaskActivity({
      organizationId,
      taskId,
      userId,
      page,
      limit,
      skip,
    });

    return res.status(200).json({
      success: true,
      message: "Task activity fetched successfully",
      data: result.logs,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};
