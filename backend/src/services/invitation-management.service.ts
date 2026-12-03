import prisma from "../lib/prisma.js";
import { AppError } from "../lib/app-error.js";
import { buildPaginationMeta } from "../lib/pagination.js";

export const listOrganizationInvitations = async (
  organizationId: string,
  page: number,
  limit: number,
  skip: number
) => {
  const [invitations, total] = await Promise.all([
    prisma.invitation.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        expiresAt: true,
        acceptedAt: true,
        createdAt: true,
        invitedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    }),
    prisma.invitation.count({ where: { organizationId } }),
  ]);

  return {
    invitations,
    meta: buildPaginationMeta(page, limit, total),
  };
};

export const revokeOrganizationInvitation = async (
  organizationId: string,
  invitationId: string
) => {
  const existing = await prisma.invitation.findFirst({
    where: {
      id: invitationId,
      organizationId,
    },
    select: {
      id: true,
      status: true,
    },
  });

  if (!existing) {
    throw new AppError(404, "Invitation not found");
  }

  if (existing.status !== "PENDING") {
    throw new AppError(400, "Only pending invitations can be revoked");
  }

  return await prisma.invitation.update({
    where: { id: existing.id },
    data: { status: "REVOKED" },
    select: {
      id: true,
      email: true,
      role: true,
      status: true,
    },
  });
};
