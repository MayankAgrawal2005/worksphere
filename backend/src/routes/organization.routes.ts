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
import {
  addProjectMemberController,
  createMilestoneController,
  createProjectController,
  deleteMilestoneController,
  deleteProjectController,
  getProjectByIdController,
  listMilestonesController,
  listProjectsController,
  removeProjectMemberController,
  updateMilestoneController,
  updateProjectController,
} from "../controllers/project.controller.js";
import {
  assignTaskController,
  createSubtaskController,
  createTaskCommentController,
  createTaskController,
  deleteSubtaskController,
  deleteTaskAttachmentController,
  deleteTaskCommentController,
  deleteTaskController,
  downloadTaskAttachmentController,
  getTaskByIdController,
  listMyTasksController,
  listProjectActivityController,
  listProjectTasksController,
  listTaskActivityController,
  updateSubtaskController,
  updateTaskController,
  uploadTaskAttachmentController,
} from "../controllers/task.controller.js";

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

// Organization projects management
router.get(
  "/:organizationId/projects",
  authorizeOrganizationRole([
    "ORG_OWNER",
    "PROJECT_MANAGER",
    "MEMBER",
    "AUDITOR",
  ]),
  listProjectsController
);

router.post(
  "/:organizationId/projects",
  authorizeOrganizationRole(["ORG_OWNER", "PROJECT_MANAGER"]),
  createProjectController
);

router.get(
  "/:organizationId/projects/:projectId",
  authorizeOrganizationRole([
    "ORG_OWNER",
    "PROJECT_MANAGER",
    "MEMBER",
    "AUDITOR",
  ]),
  getProjectByIdController
);

router.patch(
  "/:organizationId/projects/:projectId",
  authorizeOrganizationRole(["ORG_OWNER", "PROJECT_MANAGER"]),
  updateProjectController
);

router.delete(
  "/:organizationId/projects/:projectId",
  authorizeOrganizationRole(["ORG_OWNER"]),
  deleteProjectController
);

// Project members assignment
router.post(
  "/:organizationId/projects/:projectId/members",
  authorizeOrganizationRole(["ORG_OWNER", "PROJECT_MANAGER"]),
  addProjectMemberController
);

router.delete(
  "/:organizationId/projects/:projectId/members/:membershipId",
  authorizeOrganizationRole(["ORG_OWNER", "PROJECT_MANAGER"]),
  removeProjectMemberController
);

// Project milestones
router.get(
  "/:organizationId/projects/:projectId/milestones",
  authorizeOrganizationRole([
    "ORG_OWNER",
    "PROJECT_MANAGER",
    "MEMBER",
    "AUDITOR",
  ]),
  listMilestonesController
);

router.post(
  "/:organizationId/projects/:projectId/milestones",
  authorizeOrganizationRole(["ORG_OWNER", "PROJECT_MANAGER"]),
  createMilestoneController
);

router.patch(
  "/:organizationId/projects/:projectId/milestones/:milestoneId",
  authorizeOrganizationRole(["ORG_OWNER", "PROJECT_MANAGER"]),
  updateMilestoneController
);

router.delete(
  "/:organizationId/projects/:projectId/milestones/:milestoneId",
  authorizeOrganizationRole(["ORG_OWNER", "PROJECT_MANAGER"]),
  deleteMilestoneController
);

// Tasks inside a project
router.get(
  "/:organizationId/projects/:projectId/tasks",
  authorizeOrganizationRole([
    "ORG_OWNER",
    "PROJECT_MANAGER",
    "MEMBER",
    "AUDITOR",
  ]),
  listProjectTasksController
);

router.post(
  "/:organizationId/projects/:projectId/tasks",
  authorizeOrganizationRole(["ORG_OWNER", "PROJECT_MANAGER"]),
  createTaskController
);

// Project activity timeline
router.get(
  "/:organizationId/projects/:projectId/activity",
  authorizeOrganizationRole([
    "ORG_OWNER",
    "PROJECT_MANAGER",
    "MEMBER",
    "AUDITOR",
  ]),
  listProjectActivityController
);

// Member's own assigned tasks across organization
router.get(
  "/:organizationId/tasks/my",
  authorizeOrganizationRole(["ORG_OWNER", "PROJECT_MANAGER", "MEMBER"]),
  listMyTasksController
);

// Single task operations (tenant + project + role checked in service)
router.get(
  "/:organizationId/tasks/:taskId",
  authorizeOrganizationRole([
    "ORG_OWNER",
    "PROJECT_MANAGER",
    "MEMBER",
    "AUDITOR",
  ]),
  getTaskByIdController
);

router.patch(
  "/:organizationId/tasks/:taskId",
  authorizeOrganizationRole(["ORG_OWNER", "PROJECT_MANAGER", "MEMBER"]),
  updateTaskController
);

router.patch(
  "/:organizationId/tasks/:taskId/assign",
  authorizeOrganizationRole(["ORG_OWNER", "PROJECT_MANAGER"]),
  assignTaskController
);

router.delete(
  "/:organizationId/tasks/:taskId",
  authorizeOrganizationRole(["ORG_OWNER", "PROJECT_MANAGER"]),
  deleteTaskController
);

// Subtasks
router.post(
  "/:organizationId/tasks/:taskId/subtasks",
  authorizeOrganizationRole(["ORG_OWNER", "PROJECT_MANAGER", "MEMBER"]),
  createSubtaskController
);

router.patch(
  "/:organizationId/tasks/:taskId/subtasks/:subtaskId",
  authorizeOrganizationRole(["ORG_OWNER", "PROJECT_MANAGER", "MEMBER"]),
  updateSubtaskController
);

router.delete(
  "/:organizationId/tasks/:taskId/subtasks/:subtaskId",
  authorizeOrganizationRole(["ORG_OWNER", "PROJECT_MANAGER"]),
  deleteSubtaskController
);

// Task comments
router.post(
  "/:organizationId/tasks/:taskId/comments",
  authorizeOrganizationRole(["ORG_OWNER", "PROJECT_MANAGER", "MEMBER"]),
  createTaskCommentController
);

router.delete(
  "/:organizationId/tasks/:taskId/comments/:commentId",
  authorizeOrganizationRole(["ORG_OWNER", "PROJECT_MANAGER", "MEMBER"]),
  deleteTaskCommentController
);

// Task attachments
router.post(
  "/:organizationId/tasks/:taskId/attachments",
  authorizeOrganizationRole(["ORG_OWNER", "PROJECT_MANAGER", "MEMBER"]),
  uploadTaskAttachmentController
);

router.get(
  "/:organizationId/tasks/:taskId/attachments/:attachmentId/download",
  authorizeOrganizationRole([
    "ORG_OWNER",
    "PROJECT_MANAGER",
    "MEMBER",
    "AUDITOR",
  ]),
  downloadTaskAttachmentController
);

router.delete(
  "/:organizationId/tasks/:taskId/attachments/:attachmentId",
  authorizeOrganizationRole(["ORG_OWNER", "PROJECT_MANAGER", "MEMBER"]),
  deleteTaskAttachmentController
);

// Task activity timeline
router.get(
  "/:organizationId/tasks/:taskId/activity",
  authorizeOrganizationRole([
    "ORG_OWNER",
    "PROJECT_MANAGER",
    "MEMBER",
    "AUDITOR",
  ]),
  listTaskActivityController
);

export default router;
