
import crypto from "node:crypto";
import type { infer as ZodInfer } from "zod";
import { env } from "../config/env.js";
import prisma from "../lib/prisma.js";
import { createInvitationSchema } from "../validations/invitation.validation.js";
import { sendInvitationEmail } from "./email.service.js";
type CreateInvitationInput = ZodInfer<
  typeof createInvitationSchema
>;

export const createInvitation = async (
  userId: string,
  data: CreateInvitationInput
) => {
  // 1. Find the Owner's active membership in the selected organization
  const membership = await prisma.organizationMembership.findFirst({
    where: {
      userId,
      organizationId: data.organizationId,
      role: "ORG_OWNER",
      status: "ACTIVE",
    },
  });

  // 2. Verify that the logged-in user is an active Owner of this organization
  if (!membership) {
    throw new Error("You are not an active owner of this organization");
  }

  // 3. Check whether the email already belongs to this organization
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
        status: "ACTIVE",
      },
    });

  if (existingMembership) {
    throw new Error(
      "This user is already a member of your organization."
    );
  }
}

  // 3. Check whether a pending invitation already exists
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

  // 4. Generate a secure random invitation token
  const invitationToken = crypto.randomBytes(32).toString("hex");

  // 5. Hash the token before storing it
  const tokenHash = crypto
    .createHash("sha256")
    .update(invitationToken)
    .digest("hex");

  // 6. Set invitation expiry to seven days
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  // 7. Save invitation in the database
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

  // 9. Generate the invitation URL
const invitationUrl = `${env.FRONTEND_URL}/accept-invitation?token=${invitationToken}`;

// 10. Send the invitation email
await sendInvitationEmail({
  email: invitation.email,
  organizationName: invitation.organization.name,
  role: invitation.role,
  invitationUrl,
  expiresAt: invitation.expiresAt,
});

  return {
    invitation,
    invitationUrl,
  };
};


