import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeOrganizationRole } from "../middleware/authorize-role.js";
import {
  getOrganizationInvitationsController,
  revokeOrganizationInvitationController,
} from "../controllers/invitation-management.controller.js";

const router = Router();

router.use(authenticate);

// Organization invitations management (ORG_OWNER only)
router.get(
  "/:organizationId/invitations",
  authorizeOrganizationRole(["ORG_OWNER"]),
  getOrganizationInvitationsController
);

router.delete(
  "/:organizationId/invitations/:invitationId",
  authorizeOrganizationRole(["ORG_OWNER"]),
  revokeOrganizationInvitationController
);

export default router;
