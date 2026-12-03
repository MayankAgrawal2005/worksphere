import prisma from "../lib/prisma.js";
import { AppError } from "../lib/app-error.js";
import { buildPaginationMeta } from "../lib/pagination.js";
import type { OrganizationStatus } from "../generated/prisma/client.js";

export const getPlatformStats = async () => {
  const [
    totalOrganizations,
    activeOrganizations,
    suspendedOrganizations,
    totalUsers,
    pendingInvitations,
  ] = await Promise.all([
    prisma.organization.count(),
    prisma.organization.count({ where: { status: "ACTIVE" } }),
    prisma.organization.count({ where: { status: "SUSPENDED" } }),
    prisma.user.count(),
    prisma.invitation.count({
      where: {
        status: "PENDING",
        expiresAt: { gt: new Date() },
      },
    }),
  ]);

  return {
    totalOrganizations,
    activeOrganizations,
    suspendedOrganizations,
    totalUsers,
    pendingInvitations,
  };
};

export const listAllOrganizations = async (
  page: number,
  limit: number,
  skip: number,
  search?: string,
  status?: OrganizationStatus
) => {
  const where = {
    ...(search
      ? {
          name: {
            contains: search,
            mode: "insensitive" as const,
          },
        }
      : {}),
    ...(status ? { status } : {}),
  };

  const [organizations, total] = await Promise.all([
    prisma.organization.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      select: {
        id: true,
        name: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            memberships: {
              where: { status: "ACTIVE" },
            },
            invitations: {
              where: { status: "PENDING" },
            },
          },
        },
        memberships: {
          where: {
            role: "ORG_OWNER",
            status: "ACTIVE",
          },
          take: 1,
          select: {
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
    }),
    prisma.organization.count({ where }),
  ]);

  return {
    organizations: organizations.map((org) => ({
      id: org.id,
      name: org.name,
      status: org.status,
      createdAt: org.createdAt,
      updatedAt: org.updatedAt,
      activeMembersCount: org._count.memberships,
      pendingInvitationsCount: org._count.invitations,
      owner: org.memberships[0]?.user ?? null,
    })),
    meta: buildPaginationMeta(page, limit, total),
  };
};

export const updateOrganizationStatus = async (
  orgId: string,
  status: OrganizationStatus
) => {
  const existing = await prisma.organization.findUnique({
    where: { id: orgId },
    select: { id: true, name: true, status: true },
  });

  if (!existing) {
    throw new AppError(404, "Organization not found");
  }

  return await prisma.organization.update({
    where: { id: orgId },
    data: { status },
    select: {
      id: true,
      name: true,
      status: true,
      updatedAt: true,
    },
  });
};
