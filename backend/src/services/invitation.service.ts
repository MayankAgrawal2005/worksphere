import crypto from "node:crypto";
import type { infer as ZodInfer } from "zod";
import { env } from "../config/env.js";
import prisma from "../lib/prisma.js";
import { createInvitationSchema } from "../validations/invitation.validation.js";
import { sendInvitationEmail } from "./email.service.js";

type CreateInvitationInput = ZodInfer<typeof createInvitationSchema>;

export const createInvitation = async (
  userId: string,
  data: CreateInvitationInput
) => {
  const membership = await prisma.organizationMembership.findFirst({
    where: {
      userId,
      organizationId: data.organizationId,
      role: "ORG_OWNER",
      status: "ACTIVE",
      user: {
        status: "ACTIVE",
      },
      organization: {
        status: "ACTIVE",
      },
    },
  });

  if (!membership) {
    throw new Error("You are not an active owner of this organization");
  }

  const existingUser = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
    select: {
      id: true,
    },
  });

  if (existingUser) {
    const existingMembership =
      await prisma.organizationMembership.findFirst({
        where: {
          userId: existingUser.id,
          organizationId: membership.organizationId,
          status: {
            in: ["ACTIVE", "SUSPENDED"],
          },
        },
      });

    if (existingMembership) {
      throw new Error(
        "This user is already a member of your organization."
      );
    }
  }

  const existingInvitation = await prisma.invitation.findFirst({
    where: {
      email: data.email,
      organizationId: membership.organizationId,
      status: "PENDING",
      expiresAt: {
        gt: new Date(),
      },
    },
  });

  if (existingInvitation) {
    throw new Error("An active invitation already exists for this email");
  }

  const invitationToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto
    .createHash("sha256")
    .update(invitationToken)
    .digest("hex");

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  const invitation = await prisma.invitation.create({
    data: {
      email: data.email,
      organizationId: membership.organizationId,
      invitedById: userId,
      role: data.role,
      tokenHash,
      expiresAt,
    },
    select: {
      id: true,
      email: true,
      role: true,
      status: true,
      expiresAt: true,
      organization: {
        select: {
          name: true,
        },
      },
    },
  });

  const invitationUrl = `${env.FRONTEND_URL}/accept-invitation?token=${invitationToken}`;

  try {
    await sendInvitationEmail({
      email: invitation.email,
      organizationName: invitation.organization.name,
      role: invitation.role,
      invitationUrl,
      expiresAt: invitation.expiresAt,
    });
  } catch (mailError) {
    // Compensate by removing unsent invitation so owner isn't blocked from retrying
    await prisma.invitation
      .delete({ where: { id: invitation.id } })
      .catch(() => undefined);
    throw mailError;
  }

  return {
    invitation,
    invitationUrl,
  };
};
