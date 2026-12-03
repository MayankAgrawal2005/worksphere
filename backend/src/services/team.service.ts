import prisma from "../lib/prisma.js";
import { AppError } from "../lib/app-error.js";
import { buildPaginationMeta } from "../lib/pagination.js";
import {
  findActiveMembershipInOrg,
  findTeamByNameInOrg,
  findTeamInOrg,
  findTeamsByOrganization,
} from "../repositories/team.repository.js";

const formatTeam = (team: Awaited<ReturnType<typeof findTeamInOrg>>) => {
  if (!team) return null;

  return {
    id: team.id,
    organizationId: team.organizationId,
    name: team.name,
    description: team.description,
    createdBy: team.createdBy,
    createdAt: team.createdAt,
    updatedAt: team.updatedAt,
    members: team.members.map((tm) => ({
      id: tm.id,
      membershipId: tm.membershipId,
      joinedAt: tm.joinedAt,
      role: tm.membership.role,
      status: tm.membership.status,
      user: tm.membership.user,
    })),
  };
};

export const listTeams = async (params: {
  organizationId: string;
  page: number;
  limit: number;
  skip: number;
  search?: string | undefined;
}) => {
  const { teams, total } = await findTeamsByOrganization({
    organizationId: params.organizationId,
    skip: params.skip,
    take: params.limit,
    search: params.search,
  });

  return {
    teams: teams.map((t) => formatTeam(t)),
    meta: buildPaginationMeta(params.page, params.limit, total),
  };
};

export const createTeam = async (params: {
  organizationId: string;
  createdById: string;
  name: string;
  description?: string | undefined;
}) => {
  const duplicate = await findTeamByNameInOrg(
    params.organizationId,
    params.name
  );

  if (duplicate) {
    throw new AppError(
      409,
      "A team with this name already exists in this organization"
    );
  }

  const created = await prisma.team.create({
    data: {
      organizationId: params.organizationId,
      createdById: params.createdById,
      name: params.name,
      description: params.description ?? null,
    },
    select: { id: true },
  });

  const fullTeam = await findTeamInOrg(params.organizationId, created.id);
  return formatTeam(fullTeam);
};

export const updateTeam = async (params: {
  organizationId: string;
  teamId: string;
  name?: string | undefined;
  description?: string | null | undefined;
}) => {
  const existing = await findTeamInOrg(params.organizationId, params.teamId);

  if (!existing) {
    throw new AppError(404, "Team not found");
  }

  if (params.name !== undefined) {
    const duplicate = await findTeamByNameInOrg(
      params.organizationId,
      params.name,
      params.teamId
    );

    if (duplicate) {
      throw new AppError(
        409,
        "A team with this name already exists in this organization"
      );
    }
  }

  await prisma.team.update({
    where: { id: existing.id },
    data: {
      ...(params.name !== undefined ? { name: params.name } : {}),
      ...(params.description !== undefined
        ? { description: params.description }
        : {}),
    },
  });

  const updated = await findTeamInOrg(params.organizationId, existing.id);
  return formatTeam(updated);
};

export const deleteTeam = async (organizationId: string, teamId: string) => {
  const existing = await findTeamInOrg(organizationId, teamId);

  if (!existing) {
    throw new AppError(404, "Team not found");
  }

  await prisma.team.delete({
    where: { id: existing.id },
  });

  return { id: existing.id };
};

export const addMemberToTeam = async (params: {
  organizationId: string;
  teamId: string;
  membershipId: string;
}) => {
  const [team, activeMembership] = await Promise.all([
    findTeamInOrg(params.organizationId, params.teamId),
    findActiveMembershipInOrg(params.organizationId, params.membershipId),
  ]);

  if (!team) {
    throw new AppError(404, "Team not found");
  }

  if (!activeMembership) {
    throw new AppError(
      400,
      "User must be an active member of this organization to join the team"
    );
  }

  const existingTeamMember = await prisma.teamMember.findUnique({
    where: {
      teamId_membershipId: {
        teamId: team.id,
        membershipId: activeMembership.id,
      },
    },
  });

  if (existingTeamMember) {
    throw new AppError(409, "Member is already part of this team");
  }

  await prisma.teamMember.create({
    data: {
      organizationId: params.organizationId,
      teamId: team.id,
      membershipId: activeMembership.id,
    },
  });

  const updated = await findTeamInOrg(params.organizationId, team.id);
  return formatTeam(updated);
};

export const removeMemberFromTeam = async (params: {
  organizationId: string;
  teamId: string;
  membershipId: string;
}) => {
  const existingTeamMember = await prisma.teamMember.findFirst({
    where: {
      organizationId: params.organizationId,
      teamId: params.teamId,
      membershipId: params.membershipId,
    },
    select: { id: true },
  });

  if (!existingTeamMember) {
    throw new AppError(404, "Team member not found");
  }

  await prisma.teamMember.delete({
    where: { id: existingTeamMember.id },
  });

  const updated = await findTeamInOrg(params.organizationId, params.teamId);
  return formatTeam(updated);
};
