import { z } from "zod";

export const createTeamSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Team name must be at least 2 characters")
    .max(80, "Team name cannot exceed 80 characters"),
  description: z
    .string()
    .trim()
    .max(300, "Description cannot exceed 300 characters")
    .optional(),
});

export const updateTeamSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Team name must be at least 2 characters")
      .max(80, "Team name cannot exceed 80 characters")
      .optional(),
    description: z
      .string()
      .trim()
      .max(300, "Description cannot exceed 300 characters")
      .nullable()
      .optional(),
  })
  .refine(
    (data) => data.name !== undefined || data.description !== undefined,
    { message: "At least one field must be provided to update" }
  );

export const addTeamMemberSchema = z.object({
  membershipId: z.string().uuid("Valid membership ID is required"),
});
