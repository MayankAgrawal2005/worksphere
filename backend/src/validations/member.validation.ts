import { z } from "zod";

export const updateMemberRoleSchema = z.object({
  role: z.enum(["ORG_OWNER", "PROJECT_MANAGER", "MEMBER", "AUDITOR"], {
    message: "Role must be ORG_OWNER, PROJECT_MANAGER, MEMBER, or AUDITOR",
  }),
});

export const updateMemberStatusSchema = z.object({
  status: z.enum(["ACTIVE", "SUSPENDED"], {
    message: "Status must be ACTIVE or SUSPENDED",
  }),
});
