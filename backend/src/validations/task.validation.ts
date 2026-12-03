import { z } from "zod";

export const ALLOWED_ATTACHMENT_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/pdf",
  "text/plain",
  "text/csv",
  "application/json",
] as const;

export const MAX_ATTACHMENT_BYTES = 2 * 1024 * 1024; // 2 MB

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Task title must be at least 2 characters")
    .max(160, "Task title cannot exceed 160 characters"),
  description: z
    .string()
    .trim()
    .max(2000, "Description cannot exceed 2000 characters")
    .optional(),
  priority: z
    .enum(["LOW", "MEDIUM", "HIGH", "URGENT"], {
      message: "Invalid priority",
    })
    .default("MEDIUM"),
  milestoneId: z.string().uuid("Invalid milestone ID").nullable().optional(),
  assigneeMembershipId: z
    .string()
    .uuid("Invalid assignee membership ID")
    .nullable()
    .optional(),
  dueDate: z
    .string()
    .datetime({ message: "Valid ISO due date required" })
    .nullable()
    .optional(),
});

export const updateTaskSchema = z
  .object({
    version: z.number().int().positive("Valid task version is required"),
    title: z
      .string()
      .trim()
      .min(2, "Task title must be at least 2 characters")
      .max(160, "Task title cannot exceed 160 characters")
      .optional(),
    description: z
      .string()
      .trim()
      .max(2000, "Description cannot exceed 2000 characters")
      .nullable()
      .optional(),
    status: z
      .enum(["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"], {
        message: "Invalid task status",
      })
      .optional(),
    priority: z
      .enum(["LOW", "MEDIUM", "HIGH", "URGENT"], {
        message: "Invalid priority",
      })
      .optional(),
    milestoneId: z.string().uuid("Invalid milestone ID").nullable().optional(),
    dueDate: z
      .string()
      .datetime({ message: "Valid ISO due date required" })
      .nullable()
      .optional(),
  })
  .refine(
    (data) =>
      data.title !== undefined ||
      data.description !== undefined ||
      data.status !== undefined ||
      data.priority !== undefined ||
      data.milestoneId !== undefined ||
      data.dueDate !== undefined,
    { message: "At least one task field must be provided to update" }
  );

export const assignTaskSchema = z.object({
  version: z.number().int().positive("Valid task version is required"),
  assigneeMembershipId: z
    .string()
    .uuid("Valid assignee membership ID is required")
    .nullable(),
});

export const createSubtaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Subtask title is required")
    .max(200, "Subtask title cannot exceed 200 characters"),
});

export const updateSubtaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Subtask title is required")
      .max(200, "Subtask title cannot exceed 200 characters")
      .optional(),
    isCompleted: z.boolean().optional(),
  })
  .refine(
    (data) => data.title !== undefined || data.isCompleted !== undefined,
    { message: "Title or completion status is required" }
  );

export const createCommentSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Comment cannot be empty")
    .max(2000, "Comment cannot exceed 2000 characters"),
});

export const uploadAttachmentSchema = z.object({
  fileName: z
    .string()
    .trim()
    .min(1, "File name is required")
    .max(180, "File name is too long"),
  mimeType: z.enum(ALLOWED_ATTACHMENT_MIME_TYPES, {
    message:
      "Unsupported file type. Allowed: PNG, JPEG, WEBP, PDF, TXT, CSV, JSON",
  }),
  contentBase64: z
    .string()
    .min(1, "File content is required")
    .max(3 * 1024 * 1024, "Encoded file exceeds maximum upload limit"),
});
