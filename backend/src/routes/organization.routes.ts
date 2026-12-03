import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeOrganizationRole } from "../middleware/authorize-role.js";
import {
  getOrganizationInvitationsController,
  revokeOrganizationInvitationController,
} from "../controllers/invitation-management.controller.js";
import {
  getOrganizationOverviewController,
  listMembersController,
  removeMemberController,
  updateMemberRoleController,
  updateMemberStatusController,
} from "../controllers/member.controller.js";
import {
  addTeamMemberController,
  createTeamController,
  deleteTeamController,
  listTeamsController,
  removeTeamMemberController,
  updateTeamController,
} from "../controllers/team.controller.js";

const router = Router();

router.use(authenticate);

// Organization overview stats (all active roles)
router.get(
  "/:organizationId/overview",
  authorizeOrganizationRole([
    "ORG_OWNER",
    "PROJECT_MANAGER",
    "MEMBER",
    "AUDITOR",
  ]),
  getOrganizationOverviewController
);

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

// Organization members management
router.get(
  "/:organizationId/members",
  authorizeOrganizationRole([
    "ORG_OWNER",
    "PROJECT_MANAGER",
    "MEMBER",
    "AUDITOR",
  ]),
  listMembersController
);

router.patch(
  "/:organizationId/members/:membershipId/role",
  authorizeOrganizationRole(["ORG_OWNER"]),
  updateMemberRoleController
);

router.patch(
  "/:organizationId/members/:membershipId/status",
  authorizeOrganizationRole(["ORG_OWNER"]),
  updateMemberStatusController
);

router.delete(
  "/:organizationId/members/:membershipId",
  authorizeOrganizationRole(["ORG_OWNER"]),
  removeMemberController
);

// Organization teams management
router.get(
  "/:organizationId/teams",
  authorizeOrganizationRole([
    "ORG_OWNER",
    "PROJECT_MANAGER",
    "MEMBER",
    "AUDITOR",
  ]),
  listTeamsController
);

router.post(
  "/:organizationId/teams",
  authorizeOrganizationRole(["ORG_OWNER", "PROJECT_MANAGER"]),
  createTeamController
);

router.patch(
  "/:organizationId/teams/:teamId",
  authorizeOrganizationRole(["ORG_OWNER", "PROJECT_MANAGER"]),
  updateTeamController
);

router.delete(
  "/:organizationId/teams/:teamId",
  authorizeOrganizationRole(["ORG_OWNER"]),
  deleteTeamController
);

router.post(
  "/:organizationId/teams/:teamId/members",
  authorizeOrganizationRole(["ORG_OWNER", "PROJECT_MANAGER"]),
  addTeamMemberController
);

router.delete(
  "/:organizationId/teams/:teamId/members/:membershipId",
  authorizeOrganizationRole(["ORG_OWNER", "PROJECT_MANAGER"]),
  removeTeamMemberController
);

export default router;
