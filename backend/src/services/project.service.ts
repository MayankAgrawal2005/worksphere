import prisma from "../lib/prisma.js";
import { AppError } from "../lib/app-error.js";
import { buildPaginationMeta } from "../lib/pagination.js";
import type {
  MilestoneStatus,
  ProjectMemberRole,
  ProjectStatus,
} from "../generated/prisma/client.js";
import {
  findCallerMembershipInOrg,
  findMilestoneInProject,
  findProjectByNameInOrg,
  findProjectInOrg,
  findProjectsForMember,
} from "../repositories/project.repository.js";
import {
  findActiveMembershipInOrg,
  findTeamInOrg,
} from "../repositories/team.repository.js";

const formatProject = (
  project: Awaited<ReturnType<typeof findProjectInOrg>>
) => {
  if (!project) return null;

  return {
    id: project.id,
    organizationId: project.organizationId,
    teamId: project.teamId,
    team: project.team,
    name: project.name,
    description: project.description,
    status: project.status,
    archivedAt: project.archivedAt,
    createdBy: project.createdBy,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
    members: project.members.map((pm) => ({
      id: pm.id,
      membershipId: pm.membershipId,
      projectRole: pm.projectRole,
      addedAt: pm.addedAt,
      orgRole: pm.membership.role,
      status: pm.membership.status,
      user: pm.membership.user,
    })),
    milestones: project.milestones,
  };
};

const ensureProjectAccess = async (params: {
  organizationId: string;
  projectId: string;
  userId: string;
  requireWrite?: boolean;
}) => {
  const [caller, project] = await Promise.all([
    findCallerMembershipInOrg(params.organizationId, params.userId),
    findProjectInOrg(params.organizationId, params.projectId),
  ]);

  if (!project) {
    throw new AppError(404, "Project not found");
  }

  if (!caller) {
    throw new AppError(403, "You do not have permission to access this project");
  }

  if (caller.role === "ORG_OWNER") {
    return { caller, project };
  }

  if (!params.requireWrite && caller.role === "AUDITOR") {
    return { caller, project };
  }

  const isProjectMember = project.members.some(
    (m) => m.membershipId === caller.id
  );

  if (!isProjectMember) {
    throw new AppError(
      403,
      "You are not assigned as a member of this project"
    );
  }

  if (params.requireWrite && caller.role !== "PROJECT_MANAGER") {
    throw new AppError(403, "Insufficient permissions to modify this project");
  }

  return { caller, project };
};

export const listProjects = async (params: {
  organizationId: string;
  userId: string;
  page: number;
  limit: number;
  skip: number;
  status?: ProjectStatus | undefined;
  search?: string | undefined;
}) => {
  const caller = await findCallerMembershipInOrg(
    params.organizationId,
    params.userId
  );

  if (!caller) {
    throw new AppError(
      403,
      "You do not have permission to access this organization"
    );
  }

  const includeAll =
    caller.role === "ORG_OWNER" || caller.role === "AUDITOR";

  const { projects, total } = await findProjectsForMember({
    organizationId: params.organizationId,
    membershipId: caller.id,
    includeAll,
    skip: params.skip,
    take: params.limit,
    status: params.status,
    search: params.search,
  });

  return {
    projects: projects.map((p) => formatProject(p)),
    meta: buildPaginationMeta(params.page, params.limit, total),
  };
};

export const getProjectById = async (params: {
  organizationId: string;
  projectId: string;
  userId: string;
}) => {
  const { project } = await ensureProjectAccess({
    organizationId: params.organizationId,
    projectId: params.projectId,
    userId: params.userId,
    requireWrite: false,
  });

  return formatProject(project);
};

export const createProject = async (params: {
  organizationId: string;
  userId: string;
  name: string;
  description?: string | undefined;
  teamId?: string | null | undefined;
}) => {
  const [caller, duplicate] = await Promise.all([
    findCallerMembershipInOrg(params.organizationId, params.userId),
    findProjectByNameInOrg(params.organizationId, params.name),
  ]);

  if (!caller) {
    throw new AppError(403, "Active organization membership required");
  }

  if (duplicate) {
    throw new AppError(
      409,
      "A project with this name already exists in this organization"
    );
  }

  if (params.teamId) {
    const team = await findTeamInOrg(params.organizationId, params.teamId);
    if (!team) {
      throw new AppError(
        400,
        "Selected team does not belong to this organization"
      );
    }
  }

  const created = await prisma.$transaction(async (tx) => {
    const project = await tx.project.create({
      data: {
        organizationId: params.organizationId,
        createdById: params.userId,
        name: params.name,
        description: params.description ?? null,
        teamId: params.teamId ?? null,
      },
      select: { id: true },
    });

    await tx.projectMember.create({
      data: {
        organizationId: params.organizationId,
        projectId: project.id,
        membershipId: caller.id,
        projectRole: "LEAD",
      },
    });

    return project;
  });

  const fullProject = await findProjectInOrg(params.organizationId, created.id);
  return formatProject(fullProject);
};

export const updateProject = async (params: {
  organizationId: string;
  projectId: string;
  userId: string;
  name?: string | undefined;
  description?: string | null | undefined;
  status?: ProjectStatus | undefined;
  teamId?: string | null | undefined;
}) => {
  await ensureProjectAccess({
    organizationId: params.organizationId,
    projectId: params.projectId,
    userId: params.userId,
    requireWrite: true,
  });

  if (params.name !== undefined) {
    const duplicate = await findProjectByNameInOrg(
      params.organizationId,
      params.name,
      params.projectId
    );
    if (duplicate) {
      throw new AppError(
        409,
        "A project with this name already exists in this organization"
      );
    }
  }

  if (params.teamId) {
    const team = await findTeamInOrg(params.organizationId, params.teamId);
    if (!team) {
      throw new AppError(
        400,
        "Selected team does not belong to this organization"
      );
    }
  }

  await prisma.project.update({
    where: { id: params.projectId },
    data: {
      ...(params.name !== undefined ? { name: params.name } : {}),
      ...(params.description !== undefined
        ? { description: params.description }
        : {}),
      ...(params.teamId !== undefined ? { teamId: params.teamId } : {}),
      ...(params.status !== undefined
        ? {
            status: params.status,
            archivedAt: params.status === "ARCHIVED" ? new Date() : null,
          }
        : {}),
    },
  });

  const updated = await findProjectInOrg(
    params.organizationId,
    params.projectId
  );
  return formatProject(updated);
};

export const deleteProject = async (
  organizationId: string,
  projectId: string
) => {
  const existing = await findProjectInOrg(organizationId, projectId);
  if (!existing) {
    throw new AppError(404, "Project not found");
  }

  await prisma.project.delete({
    where: { id: existing.id },
  });

  return { id: existing.id };
};

export const addProjectMember = async (params: {
  organizationId: string;
  projectId: string;
  userId: string;
  membershipId: string;
  projectRole: ProjectMemberRole;
}) => {
  await ensureProjectAccess({
    organizationId: params.organizationId,
    projectId: params.projectId,
    userId: params.userId,
    requireWrite: true,
  });

  const targetMembership = await findActiveMembershipInOrg(
    params.organizationId,
    params.membershipId
  );

  if (!targetMembership) {
    throw new AppError(
      400,
      "User must be an active member of this organization to join the project"
    );
  }

  const existing = await prisma.projectMember.findUnique({
    where: {
      projectId_membershipId: {
        projectId: params.projectId,
        membershipId: params.membershipId,
      },
    },
  });

  if (existing) {
    throw new AppError(409, "Member is already assigned to this project");
  }

  await prisma.projectMember.create({
    data: {
      organizationId: params.organizationId,
      projectId: params.projectId,
      membershipId: params.membershipId,
      projectRole: params.projectRole,
    },
  });

  const updated = await findProjectInOrg(
    params.organizationId,
    params.projectId
  );
  return formatProject(updated);
};

export const removeProjectMember = async (params: {
  organizationId: string;
  projectId: string;
  userId: string;
  membershipId: string;
}) => {
  await ensureProjectAccess({
    organizationId: params.organizationId,
    projectId: params.projectId,
    userId: params.userId,
    requireWrite: true,
  });

  const existing = await prisma.projectMember.findFirst({
    where: {
      organizationId: params.organizationId,
      projectId: params.projectId,
      membershipId: params.membershipId,
    },
    select: { id: true },
  });

  if (!existing) {
    throw new AppError(404, "Project member not found");
  }

  await prisma.projectMember.delete({
    where: { id: existing.id },
  });

  const updated = await findProjectInOrg(
    params.organizationId,
    params.projectId
  );
  return formatProject(updated);
};

export const listMilestones = async (params: {
  organizationId: string;
  projectId: string;
  userId: string;
}) => {
  const { project } = await ensureProjectAccess({
    organizationId: params.organizationId,
    projectId: params.projectId,
    userId: params.userId,
    requireWrite: false,
  });

  return project.milestones;
};

export const createMilestone = async (params: {
  organizationId: string;
  projectId: string;
  userId: string;
  title: string;
  description?: string | undefined;
  dueDate?: string | null | undefined;
}) => {
  await ensureProjectAccess({
    organizationId: params.organizationId,
    projectId: params.projectId,
    userId: params.userId,
    requireWrite: true,
  });

  return await prisma.milestone.create({
    data: {
      organizationId: params.organizationId,
      projectId: params.projectId,
      title: params.title,
      description: params.description ?? null,
      dueDate: params.dueDate ? new Date(params.dueDate) : null,
    },
  });
};

export const updateMilestone = async (params: {
  organizationId: string;
  projectId: string;
  milestoneId: string;
  userId: string;
  title?: string | undefined;
  description?: string | null | undefined;
  dueDate?: string | null | undefined;
  status?: MilestoneStatus | undefined;
}) => {
  await ensureProjectAccess({
    organizationId: params.organizationId,
    projectId: params.projectId,
    userId: params.userId,
    requireWrite: true,
  });

  const existing = await findMilestoneInProject(
    params.organizationId,
    params.projectId,
    params.milestoneId
  );

  if (!existing) {
    throw new AppError(404, "Milestone not found");
  }

  return await prisma.milestone.update({
    where: { id: existing.id },
    data: {
      ...(params.title !== undefined ? { title: params.title } : {}),
      ...(params.description !== undefined
        ? { description: params.description }
        : {}),
      ...(params.dueDate !== undefined
        ? { dueDate: params.dueDate ? new Date(params.dueDate) : null }
        : {}),
      ...(params.status !== undefined ? { status: params.status } : {}),
    },
  });
};

export const deleteMilestone = async (params: {
  organizationId: string;
  projectId: string;
  milestoneId: string;
  userId: string;
}) => {
  await ensureProjectAccess({
    organizationId: params.organizationId,
    projectId: params.projectId,
    userId: params.userId,
    requireWrite: true,
  });

  const existing = await findMilestoneInProject(
    params.organizationId,
    params.projectId,
    params.milestoneId
  );

  if (!existing) {
    throw new AppError(404, "Milestone not found");
  }

  await prisma.milestone.delete({
    where: { id: existing.id },
  });

  return { id: existing.id };
};
