import { z } from "zod";

export const updateOrganizationStatusSchema = z.object({
  status: z.enum(["ACTIVE", "SUSPENDED"], {
    message: "Status must be ACTIVE or SUSPENDED",
  }),
});
