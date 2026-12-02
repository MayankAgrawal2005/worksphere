
import crypto from "node:crypto";

import prisma from "../lib/prisma.js";
import bcrypt from "bcryptjs";
import type { infer as ZodInfer } from "zod";

import { registerFromInvitationSchema } from "../validations/accept-invitation.validation.js";


export const verifyInvitation = async (token: string) => {
  // 1. Hash the token received from the invitation URL
  const tokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  // 2. Find the invitation using its hashed token
  const invitation = await prisma.invitation.findUnique({
    where: {
      tokenHash,
    },
    include: {
      organization: {
        select: {
          name: true,
        },
      },
    },
  });

  // 3. Check whether the invitation exists
  if (!invitation) {
    throw new Error("Invalid invitation token");
  }

  // 4. Check invitation status
  if (invitation.status !== "PENDING") {
    throw new Error("This invitation is no longer pending");
  }

  // 5. Check invitation expiry
  if (invitation.expiresAt <= new Date()) {
    throw new Error("This invitation has expired");
  }

  // 6. Return verified invitation details
  return invitation;
};




 // these is when new user register from invitation
type RegisterFromInvitationInput = ZodInfer<
  typeof registerFromInvitationSchema
>;



export const registerAndAcceptInvitation = async (
  data: RegisterFromInvitationInput
) => {
  // 1. Verify the invitation
  const invitation = await verifyInvitation(data.token);

  // 2. Check whether the user already exists
  const existingUser = await prisma.user.findUnique({
    where: {
      email: invitation.email,
    },
  });

  if (existingUser) {
    throw new Error("An account already exists. Please log in.");
  }

  // 3. Hash the password
  const passwordHash = await bcrypt.hash(data.password, 12);

  // 4. Create user, membership and update invitation
  const result = await prisma.$transaction(async (tx) => {
    // Create user
    const user = await tx.user.create({
      data: {
        name: data.name,
        email: invitation.email,
        passwordHash,
      },
    });

    // Create organization membership
    const membership = await tx.organizationMembership.create({
      data: {
        userId: user.id,
        organizationId: invitation.organizationId,
        role: invitation.role,
      },
    });

    // Mark invitation as accepted
    await tx.invitation.update({
      where: {
        id: invitation.id,
      },
      data: {
        status: "ACCEPTED",
        acceptedAt: new Date(),
      },
    });

    return {
      user,
      membership,
    };
  });

  return result;
};


// now existing user want to accept the invite 
  
export const acceptInvitationForExistingUser = async (
  userId: string,
  token: string
) => {
  // 1. Verify the invitation
  const invitation = await verifyInvitation(token);

  // 2. Find the logged-in user
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user || user.status !== "ACTIVE") {
    throw new Error("User not found or inactive");
  }

  // 3. Verify that the logged-in user's email matches the invitation
  if (user.email.toLowerCase() !== invitation.email.toLowerCase()) {
    throw new Error("This invitation belongs to another email address");
  }

  // 4. Check whether the user is already a member
  const existingMembership =
    await prisma.organizationMembership.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId: invitation.organizationId,
        },
      },
    });

  if (existingMembership) {
    throw new Error("You are already a member of this organization");
  }

  // 5. Create membership and accept invitation
  const membership = await prisma.$transaction(async (tx) => {
    // Mark invitation as accepted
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

    // Create organization membership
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
