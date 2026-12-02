import { z } from "zod";

export const createInvitationSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .toLowerCase(),

  role: z.enum(["PROJECT_MANAGER", "MEMBER", "AUDITOR"], {
    message: "Role must be PROJECT_MANAGER, MEMBER or AUDITOR",
  }),

  organizationId: z
    .string()
    .uuid("Invalid organization ID"),
});