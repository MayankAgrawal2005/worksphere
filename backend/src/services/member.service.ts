import prisma from "../lib/prisma.js";
import { AppError } from "../lib/app-error.js";
import { buildPaginationMeta } from "../lib/pagination.js";
import type {
  MembershipStatus,
  OrganizationRole,
} from "../generated/prisma/client.js";
import {
  countActiveOwnersInOrg,
  findMembersByOrganization,
  findMembershipInOrg,
  findOrganizationSummary,
} from "../repositories/member.repository.js";

export const getOrganizationOverview = async (organizationId: string) => {
  const summary = await findOrganizationSummary(organizationId);

  if (!summary.organization) {
    throw new AppError(404, "Organization not found");
  }

  return {
    organization: summary.organization,
    totalMembers: summary.totalMembers,
    activeTeams: summary.activeTeams,
    pendingInvitations: summary.pendingInvitations,
    totalProjects: summary.totalProjects,
    totalTasks: summary.totalTasks,
  };
};

export const listOrganizationMembers = async (params: {
  organizationId: string;
  page: number;
  limit: number;
  skip: number;
  role?: OrganizationRole | undefined;
  status?: MembershipStatus | undefined;
  search?: string | undefined;
}) => {
  const { members, total } = await findMembersByOrganization({
    organizationId: params.organizationId,
    skip: params.skip,
    take: params.limit,
    role: params.role,
    status: params.status,
    search: params.search,
  });

  return {
    members: members.map((m) => ({
      id: m.id,
      userId: m.userId,
      organizationId: m.organizationId,
      name: m.user.name,
      email: m.user.email,
      userStatus: m.user.status,
      role: m.role,
      status: m.status,
      joinedAt: m.joinedAt,
    })),
    meta: buildPaginationMeta(params.page, params.limit, total),
  };
};

export const updateOrganizationMemberRole = async (
  organizationId: string,
  membershipId: string,
  role: OrganizationRole,
  actorUserId: string
) => {
  return await prisma.$transaction(async (tx) => {
    const existing = await findMembershipInOrg(organizationId, membershipId, tx);

    if (!existing) {
      throw new AppError(404, "Organization member not found");
    }

    if (existing.userId === actorUserId) {
      throw new AppError(400, "You cannot change your own organization role");
    }

    if (existing.status === "REMOVED") {
      throw new AppError(400, "Cannot change role of a removed member");
    }

    if (
      existing.role === "ORG_OWNER" &&
      role !== "ORG_OWNER" &&
      existing.status === "ACTIVE"
    ) {
      const ownerCount = await countActiveOwnersInOrg(organizationId, tx);
      if (ownerCount <= 1) {
        throw new AppError(
          400,
          "Organization must have at least one active owner"
        );
      }
    }

    const updated = await tx.organizationMembership.update({
      where: { id: existing.id },
      data: { role },
      select: {
        id: true,
        userId: true,
        organizationId: true,
        role: true,
        status: true,
        joinedAt: true,
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    return {
      id: updated.id,
      userId: updated.userId,
      organizationId: updated.organizationId,
      name: updated.user.name,
      email: updated.user.email,
      role: updated.role,
      status: updated.status,
      joinedAt: updated.joinedAt,
    };
  });
};

export const updateOrganizationMemberStatus = async (
  organizationId: string,
  membershipId: string,
  status: MembershipStatus,
  actorUserId: string
) => {
  return await prisma.$transaction(async (tx) => {
    const existing = await findMembershipInOrg(organizationId, membershipId, tx);

    if (!existing) {
      throw new AppError(404, "Organization member not found");
    }

    if (existing.userId === actorUserId) {
      throw new AppError(
        400,
        "You cannot suspend or remove your own account"
      );
    }

    if (existing.status === "REMOVED" && status !== "REMOVED") {
      throw new AppError(
        400,
        "Removed members must be re-invited to rejoin the organization"
      );
    }

    if (
      existing.role === "ORG_OWNER" &&
      existing.status === "ACTIVE" &&
      status !== "ACTIVE"
    ) {
      const ownerCount = await countActiveOwnersInOrg(organizationId, tx);
      if (ownerCount <= 1) {
        throw new AppError(
          400,
          "Organization must have at least one active owner"
        );
      }
    }

    const updated = await tx.organizationMembership.update({
      where: { id: existing.id },
      data: { status },
      select: {
        id: true,
        userId: true,
        organizationId: true,
        role: true,
        status: true,
        joinedAt: true,
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    if (status === "REMOVED") {
      await tx.teamMember.deleteMany({
        where: {
          organizationId,
          membershipId: existing.id,
        },
      });
    }

    return {
      id: updated.id,
      userId: updated.userId,
      organizationId: updated.organizationId,
      name: updated.user.name,
      email: updated.user.email,
      role: updated.role,
      status: updated.status,
      joinedAt: updated.joinedAt,
    };
  });
};
