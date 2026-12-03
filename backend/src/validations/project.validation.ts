import { z } from "zod";

export const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Project name must be at least 2 characters")
    .max(120, "Project name cannot exceed 120 characters"),
  description: z
    .string()
    .trim()
    .max(1000, "Description cannot exceed 1000 characters")
    .optional(),
  teamId: z.string().uuid("Invalid team ID").nullable().optional(),
});

export const updateProjectSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Project name must be at least 2 characters")
      .max(120, "Project name cannot exceed 120 characters")
      .optional(),
    description: z
      .string()
      .trim()
      .max(1000, "Description cannot exceed 1000 characters")
      .nullable()
      .optional(),
    status: z
      .enum(["ACTIVE", "ON_HOLD", "COMPLETED", "ARCHIVED"], {
        message: "Invalid project status",
      })
      .optional(),
    teamId: z.string().uuid("Invalid team ID").nullable().optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.description !== undefined ||
      data.status !== undefined ||
      data.teamId !== undefined,
    { message: "At least one field must be provided to update" }
  );

export const addProjectMemberSchema = z.object({
  membershipId: z.string().uuid("Valid membership ID is required"),
  projectRole: z
    .enum(["LEAD", "CONTRIBUTOR", "VIEWER"], {
      message: "Project role must be LEAD, CONTRIBUTOR, or VIEWER",
    })
    .default("CONTRIBUTOR"),
});

export const createMilestoneSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Milestone title must be at least 2 characters")
    .max(120, "Milestone title cannot exceed 120 characters"),
  description: z
    .string()
    .trim()
    .max(500, "Description cannot exceed 500 characters")
    .optional(),
  dueDate: z.string().datetime({ message: "Valid ISO due date required" }).nullable().optional(),
});

export const updateMilestoneSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Milestone title must be at least 2 characters")
      .max(120, "Milestone title cannot exceed 120 characters")
      .optional(),
    description: z
      .string()
      .trim()
      .max(500, "Description cannot exceed 500 characters")
      .nullable()
      .optional(),
    dueDate: z
      .string()
      .datetime({ message: "Valid ISO due date required" })
      .nullable()
      .optional(),
    status: z
      .enum(["OPEN", "COMPLETED"], {
        message: "Status must be OPEN or COMPLETED",
      })
      .optional(),
  })
  .refine(
    (data) =>
      data.title !== undefined ||
      data.description !== undefined ||
      data.dueDate !== undefined ||
      data.status !== undefined,
    { message: "At least one field must be provided to update" }
  );
