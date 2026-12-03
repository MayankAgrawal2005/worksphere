import bcrypt from "bcryptjs";
import type { infer as ZodInfer } from "zod";

import prisma from "../lib/prisma.js";
import { registerSchema, loginSchema } from "../validations/auth.validation.js";
import { createSessionTokens } from "./token.service.js";

type RegisterInput = ZodInfer<typeof registerSchema>;

export const registerUser = async (data: RegisterInput) => {
  const existingUser = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });

  if (existingUser) {
    throw new Error("Email is already registered");
  }

  const passwordHash = await bcrypt.hash(data.password, 12);

  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
      },
    });

    const organization = await tx.organization.create({
      data: {
        name: data.organizationName,
      },
    });

    const membership = await tx.organizationMembership.create({
      data: {
        userId: user.id,
        organizationId: organization.id,
        role: "ORG_OWNER",
      },
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        platformRole: user.platformRole,
      },
      organization: {
        id: organization.id,
        name: organization.name,
        status: organization.status,
      },
      membership: {
        id: membership.id,
        role: membership.role,
      },
    };
  });

  const { accessToken, refreshToken } = await createSessionTokens(
    result.user.id,
    result.user.email
  );

  return {
    ...result,
    accessToken,
    refreshToken,
  };
};

type LoginInput = ZodInfer<typeof loginSchema>;

export const loginUser = async (data: LoginInput) => {
  const user = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });

  if (!user) {
    throw new Error("Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compare(
    data.password,
    user.passwordHash
  );

  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }

  if (user.status !== "ACTIVE") {
    throw new Error("Your account is not active");
  }

  const memberships = await prisma.organizationMembership.findMany({
    where: {
      userId: user.id,
      status: "ACTIVE",
    },
    include: {
      organization: {
        select: {
          id: true,
          name: true,
          status: true,
        },
      },
    },
  });

  const { accessToken, refreshToken } = await createSessionTokens(
    user.id,
    user.email
  );

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      platformRole: user.platformRole,
    },
    memberships: memberships.map((membership) => ({
      organizationId: membership.organization.id,
      organizationName: membership.organization.name,
      organizationStatus: membership.organization.status,
      role: membership.role,
    })),
  };
};

export const getCurrentUser = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      name: true,
      email: true,
      platformRole: true,
      status: true,
      memberships: {
        where: {
          status: "ACTIVE",
        },
        include: {
          organization: {
            select: {
              id: true,
              name: true,
              status: true,
            },
          },
        },
      },
    },
  });

  if (!user || user.status !== "ACTIVE") {
    throw new Error("User not found or inactive");
  }

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      platformRole: user.platformRole,
    },
    memberships: user.memberships.map((membership) => ({
      organizationId: membership.organization.id,
      organizationName: membership.organization.name,
      organizationStatus: membership.organization.status,
      role: membership.role,
    })),
  };
};
