import crypto from "node:crypto";
import jwt from "jsonwebtoken";

import { env } from "../config/env.js";
import prisma from "../lib/prisma.js";
import { AppError } from "../lib/app-error.js";
import {
  ACCESS_TOKEN_TTL,
  REFRESH_TOKEN_MAX_AGE_MS,
} from "../lib/cookies.js";

const hashToken = (token: string) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const signAccessToken = (userId: string, email: string) =>
  jwt.sign({ userId, email }, env.JWT_SECRET, {
    expiresIn: ACCESS_TOKEN_TTL,
  });

export const createSessionTokens = async (
  userId: string,
  email: string,
  familyId?: string
) => {
  const accessToken = signAccessToken(userId, email);
  const refreshToken = crypto.randomBytes(48).toString("hex");
  const tokenHash = hashToken(refreshToken);
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_MAX_AGE_MS);

  await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash,
      familyId: familyId ?? crypto.randomUUID(),
      expiresAt,
    },
  });

  return { accessToken, refreshToken };
};

export const rotateRefreshToken = async (rawRefreshToken: string) => {
  const tokenHash = hashToken(rawRefreshToken);

  const existing = await prisma.refreshToken.findUnique({
    where: { tokenHash },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          platformRole: true,
          status: true,
          memberships: {
            where: { status: "ACTIVE" },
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
      },
    },
  });

  if (!existing) {
    throw new AppError(401, "Invalid refresh token");
  }

  // Detect token reuse and revoke entire family
  if (existing.revokedAt !== null) {
    await prisma.refreshToken.updateMany({
      where: {
        familyId: existing.familyId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
    throw new AppError(401, "Session expired. Please log in again.");
  }

  if (existing.expiresAt <= new Date()) {
    await prisma.refreshToken.update({
      where: { id: existing.id },
      data: { revokedAt: new Date() },
    });
    throw new AppError(401, "Refresh token expired");
  }

  if (existing.user.status !== "ACTIVE") {
    throw new AppError(401, "User not found or inactive");
  }

  const newRefreshToken = crypto.randomBytes(48).toString("hex");
  const newTokenHash = hashToken(newRefreshToken);
  const newExpiresAt = new Date(Date.now() + REFRESH_TOKEN_MAX_AGE_MS);

  await prisma.$transaction(async (tx) => {
    const revoked = await tx.refreshToken.updateMany({
      where: {
        id: existing.id,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
        replacedByTokenHash: newTokenHash,
      },
    });

    if (revoked.count !== 1) {
      throw new AppError(401, "Refresh token has already been used");
    }

    await tx.refreshToken.create({
      data: {
        userId: existing.user.id,
        tokenHash: newTokenHash,
        familyId: existing.familyId,
        expiresAt: newExpiresAt,
      },
    });
  });

  const accessToken = signAccessToken(existing.user.id, existing.user.email);

  return {
    accessToken,
    refreshToken: newRefreshToken,
    user: {
      id: existing.user.id,
      name: existing.user.name,
      email: existing.user.email,
      platformRole: existing.user.platformRole,
    },
    memberships: existing.user.memberships.map((membership) => ({
      organizationId: membership.organization.id,
      organizationName: membership.organization.name,
      organizationStatus: membership.organization.status,
      role: membership.role,
    })),
  };
};

export const revokeRefreshToken = async (rawRefreshToken: string) => {
  const tokenHash = hashToken(rawRefreshToken);

  await prisma.refreshToken.updateMany({
    where: {
      tokenHash,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
};
