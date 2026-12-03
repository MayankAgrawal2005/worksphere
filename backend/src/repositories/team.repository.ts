import prisma from "../lib/prisma.js";

const teamSelect = {
  id: true,
  organizationId: true,
  name: true,
  description: true,
  createdById: true,
  createdAt: true,
  updatedAt: true,
  createdBy: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  members: {
    orderBy: { joinedAt: "asc" as const },
    select: {
      id: true,
      membershipId: true,
      joinedAt: true,
      membership: {
        select: {
          id: true,
          role: true,
          status: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
    },
  },
};

export const findTeamsByOrganization = async (params: {
  organizationId: string;
  skip: number;
  take: number;
  search?: string | undefined;
}) => {
  const where = {
    organizationId: params.organizationId,
    ...(params.search
      ? {
          name: {
            contains: params.search,
            mode: "insensitive" as const,
          },
        }
      : {}),
  };

  const [teams, total] = await Promise.all([
    prisma.team.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: params.skip,
      take: params.take,
      select: teamSelect,
    }),
    prisma.team.count({ where }),
  ]);

  return { teams, total };
};

export const findTeamInOrg = async (organizationId: string, teamId: string) => {
  return await prisma.team.findFirst({
    where: {
      id: teamId,
      organizationId,
    },
    select: teamSelect,
  });
};

export const findTeamByNameInOrg = async (
  organizationId: string,
  name: string,
  excludeTeamId?: string
) => {
  return await prisma.team.findFirst({
    where: {
      organizationId,
      name: {
        equals: name,
        mode: "insensitive",
      },
      ...(excludeTeamId ? { id: { not: excludeTeamId } } : {}),
    },
    select: { id: true },
  });
};

export const findActiveMembershipInOrg = async (
  organizationId: string,
  membershipId: string
) => {
  return await prisma.organizationMembership.findFirst({
    where: {
      id: membershipId,
      organizationId,
      status: "ACTIVE",
      user: {
        status: "ACTIVE",
      },
    },
    select: {
      id: true,
      role: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
};
