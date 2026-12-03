import prisma from "../lib/prisma.js";
import type {
  MembershipStatus,
  OrganizationRole,
  Prisma,
} from "../generated/prisma/client.js";

export type TxClient = Prisma.TransactionClient;

export const findOrganizationSummary = async (organizationId: string) => {
  const [
    organization,
    totalMembers,
    activeTeams,
    pendingInvitations,
    totalProjects,
    totalTasks,
  ] = await Promise.all([
    prisma.organization.findUnique({
      where: { id: organizationId },
      select: {
        id: true,
        name: true,
        status: true,
        createdAt: true,
      },
    }),
    prisma.organizationMembership.count({
      where: { organizationId, status: "ACTIVE" },
    }),
    prisma.team.count({
      where: { organizationId },
    }),
    prisma.invitation.count({
      where: {
        organizationId,
        status: "PENDING",
        expiresAt: { gt: new Date() },
      },
    }),
    prisma.project.count({
      where: { organizationId },
    }),
    prisma.task.count({
      where: { organizationId },
    }),
  ]);

  return {
    organization,
    totalMembers,
    activeTeams,
    pendingInvitations,
    totalProjects,
    totalTasks,
  };
};

export const findMembersByOrganization = async (params: {
  organizationId: string;
  skip: number;
  take: number;
  role?: OrganizationRole | undefined;
  status?: MembershipStatus | undefined;
  search?: string | undefined;
}) => {
  const where: Prisma.OrganizationMembershipWhereInput = {
    organizationId: params.organizationId,
    ...(params.role ? { role: params.role } : {}),
    ...(params.status
      ? { status: params.status }
      : { status: { not: "REMOVED" } }),
    ...(params.search
      ? {
          user: {
            OR: [
              { name: { contains: params.search, mode: "insensitive" } },
              { email: { contains: params.search, mode: "insensitive" } },
            ],
          },
        }
      : {}),
  };

  const [members, total] = await Promise.all([
    prisma.organizationMembership.findMany({
      where,
      orderBy: [{ role: "asc" }, { joinedAt: "asc" }],
      skip: params.skip,
      take: params.take,
      select: {
        id: true,
        userId: true,
        organizationId: true,
        role: true,
        status: true,
        joinedAt: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            status: true,
          },
        },
      },
    }),
    prisma.organizationMembership.count({ where }),
  ]);

  return { members, total };
};

export const findMembershipInOrg = async (
  organizationId: string,
  membershipId: string,
  client: Prisma.TransactionClient | typeof prisma = prisma
) => {
  return await client.organizationMembership.findFirst({
    where: {
      id: membershipId,
      organizationId,
    },
    select: {
      id: true,
      userId: true,
      organizationId: true,
      role: true,
      status: true,
      joinedAt: true,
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

export const countActiveOwnersInOrg = async (
  organizationId: string,
  client: Prisma.TransactionClient | typeof prisma = prisma
) => {
  return await client.organizationMembership.count({
    where: {
      organizationId,
      role: "ORG_OWNER",
      status: "ACTIVE",
    },
  });
};
