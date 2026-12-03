import prisma from "../lib/prisma.js";
import type { Prisma, ProjectStatus } from "../generated/prisma/client.js";

const projectDetailSelect = {
  id: true,
  organizationId: true,
  teamId: true,
  name: true,
  description: true,
  status: true,
  archivedAt: true,
  createdById: true,
  createdAt: true,
  updatedAt: true,
  team: {
    select: {
      id: true,
      name: true,
    },
  },
  createdBy: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  members: {
    orderBy: { addedAt: "asc" as const },
    select: {
      id: true,
      membershipId: true,
      projectRole: true,
      addedAt: true,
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
  milestones: {
    orderBy: [{ status: "asc" as const }, { dueDate: "asc" as const }, { createdAt: "asc" as const }],
    select: {
      id: true,
      organizationId: true,
      projectId: true,
      title: true,
      description: true,
      dueDate: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  },
};

export const findCallerMembershipInOrg = async (
  organizationId: string,
  userId: string,
  client: Prisma.TransactionClient | typeof prisma = prisma
) => {
  return await client.organizationMembership.findFirst({
    where: {
      organizationId,
      userId,
      status: "ACTIVE",
    },
    select: {
      id: true,
      role: true,
    },
  });
};

export const findProjectsForMember = async (params: {
  organizationId: string;
  membershipId?: string | undefined;
  includeAll: boolean;
  skip: number;
  take: number;
  status?: ProjectStatus | undefined;
  search?: string | undefined;
}) => {
  const where: Prisma.ProjectWhereInput = {
    organizationId: params.organizationId,
    ...(params.status ? { status: params.status } : {}),
    ...(params.search
      ? {
          name: {
            contains: params.search,
            mode: "insensitive",
          },
        }
      : {}),
    ...(!params.includeAll && params.membershipId
      ? {
          members: {
            some: {
              membershipId: params.membershipId,
            },
          },
        }
      : {}),
  };

  const [projects, total] = await Promise.all([
    prisma.project.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: params.skip,
      take: params.take,
      select: projectDetailSelect,
    }),
    prisma.project.count({ where }),
  ]);

  return { projects, total };
};

export const findProjectInOrg = async (
  organizationId: string,
  projectId: string
) => {
  return await prisma.project.findFirst({
    where: {
      id: projectId,
      organizationId,
    },
    select: projectDetailSelect,
  });
};

export const findProjectByNameInOrg = async (
  organizationId: string,
  name: string,
  excludeProjectId?: string
) => {
  return await prisma.project.findFirst({
    where: {
      organizationId,
      name: {
        equals: name,
        mode: "insensitive",
      },
      ...(excludeProjectId ? { id: { not: excludeProjectId } } : {}),
    },
    select: { id: true },
  });
};

export const findMilestoneInProject = async (
  organizationId: string,
  projectId: string,
  milestoneId: string
) => {
  return await prisma.milestone.findFirst({
    where: {
      id: milestoneId,
      organizationId,
      projectId,
    },
  });
};
