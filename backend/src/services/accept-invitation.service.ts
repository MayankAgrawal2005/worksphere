import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import type { infer as ZodInfer } from "zod";

import prisma from "../lib/prisma.js";
import { registerFromInvitationSchema } from "../validations/accept-invitation.validation.js";

export const verifyInvitation = async (token: string) => {
  const tokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const invitation = await prisma.invitation.findUnique({
    where: {
      tokenHash,
    },
    include: {
      organization: {
        select: {
          name: true,
          status: true,
        },
      },
    },
  });

  if (!invitation) {
    throw new Error("Invalid invitation token");
  }

  if (invitation.status !== "PENDING") {
    throw new Error("This invitation is no longer pending");
  }

  if (invitation.expiresAt <= new Date()) {
    throw new Error("This invitation has expired");
  }

  if (invitation.organization.status !== "ACTIVE") {
    throw new Error("This organization is currently suspended");
  }

  return invitation;
};

type RegisterFromInvitationInput = ZodInfer<
  typeof registerFromInvitationSchema
>;

export const registerAndAcceptInvitation = async (
  data: RegisterFromInvitationInput
) => {
  const invitation = await verifyInvitation(data.token);

  const existingUser = await prisma.user.findUnique({
    where: {
      email: invitation.email,
    },
  });

  if (existingUser) {
    throw new Error("An account already exists. Please log in.");
  }

  const passwordHash = await bcrypt.hash(data.password, 12);

  const result = await prisma.$transaction(async (tx) => {
    const updatedInvitation = await tx.invitation.updateMany({
      where: {
        id: invitation.id,
        status: "PENDING",
        expiresAt: {
          gt: new Date(),
        },
      },
      data: {
        status: "ACCEPTED",
        acceptedAt: new Date(),
      },
    });

    if (updatedInvitation.count !== 1) {
      throw new Error("Invitation is no longer available");
    }

    const user = await tx.user.create({
      data: {
        name: data.name,
        email: invitation.email,
        passwordHash,
      },
    });

    const membership = await tx.organizationMembership.create({
      data: {
        userId: user.id,
        organizationId: invitation.organizationId,
        role: invitation.role,
      },
    });

    return {
      user,
      membership,
    };
  });

  return result;
};

export const acceptInvitationForExistingUser = async (
  userId: string,
  token: string
) => {
  const invitation = await verifyInvitation(token);

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user || user.status !== "ACTIVE") {
    throw new Error("User not found or inactive");
  }

  if (user.email.toLowerCase() !== invitation.email.toLowerCase()) {
    throw new Error("This invitation belongs to another email address");
  }

  const existingMembership =
    await prisma.organizationMembership.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId: invitation.organizationId,
        },
      },
    });

  if (existingMembership && existingMembership.status !== "REMOVED") {
    throw new Error("You are already a member of this organization");
  }

  const membership = await prisma.$transaction(async (tx) => {
    const updatedInvitation = await tx.invitation.updateMany({
      where: {
        id: invitation.id,
        status: "PENDING",
        expiresAt: {
          gt: new Date(),
        },
      },
      data: {
        status: "ACCEPTED",
        acceptedAt: new Date(),
      },
    });

    if (updatedInvitation.count !== 1) {
      throw new Error("Invitation is no longer available");
    }

    if (existingMembership && existingMembership.status === "REMOVED") {
      return await tx.organizationMembership.update({
        where: { id: existingMembership.id },
        data: {
          status: "ACTIVE",
          role: invitation.role,
          joinedAt: new Date(),
        },
      });
    }

    return await tx.organizationMembership.create({
      data: {
        userId,
        organizationId: invitation.organizationId,
        role: invitation.role,
      },
    });
  });

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
    membership,
  };
};
