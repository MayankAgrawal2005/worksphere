import { describe, expect, it, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

vi.mock("../lib/prisma.js", () => ({
  default: {
    user: {
      findFirst: vi.fn(),
      count: vi.fn(),
    },
    organization: {
      count: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    organizationMembership: {
      findFirst: vi.fn(),
    },
    invitation: {
      count: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
    },
  },
}));

vi.mock("../services/token.service.js", () => ({
  createSessionTokens: vi.fn(),
  rotateRefreshToken: vi.fn(),
  revokeRefreshToken: vi.fn(),
}));

import prisma from "../lib/prisma.js";
import { rotateRefreshToken } from "../services/token.service.js";
import { AppError } from "../lib/app-error.js";
import app from "../app.js";

const signTestToken = (userId: string, email: string) =>
  jwt.sign({ userId, email }, env.JWT_SECRET, { expiresIn: "5m" });

describe("Step 1: Refresh Token & RBAC Protected Routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("POST /api/v1/auth/refresh", () => {
    it("returns 401 when refreshToken cookie is missing", async () => {
      const response = await request(app).post("/api/v1/auth/refresh");

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it("returns 401 when refreshToken is invalid or reused", async () => {
      vi.mocked(rotateRefreshToken).mockRejectedValue(
        new AppError(401, "Session expired. Please log in again.")
      );

      const response = await request(app)
        .post("/api/v1/auth/refresh")
        .set("Cookie", "refreshToken=stale-token");

      expect(response.status).toBe(401);
      expect(response.body.message).toBe(
        "Session expired. Please log in again."
      );
    });

    it("returns 200 and rotates both accessToken and refreshToken cookies", async () => {
      vi.mocked(rotateRefreshToken).mockResolvedValue({
        accessToken: "new-access-token",
        refreshToken: "new-refresh-token",
        user: {
          id: "user-1",
          name: "Test User",
          email: "test@example.com",
          platformRole: null,
        },
        memberships: [],
      });

      const response = await request(app)
        .post("/api/v1/auth/refresh")
        .set("Cookie", "refreshToken=valid-refresh-token");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      const rawCookies = response.headers["set-cookie"];
      const cookies = Array.isArray(rawCookies)
        ? rawCookies
        : rawCookies
          ? [rawCookies]
          : [];
      expect(
        cookies.some((c: string) => c.includes("accessToken=new-access-token"))
      ).toBe(true);
      expect(
        cookies.some((c: string) => c.includes("refreshToken=new-refresh-token"))
      ).toBe(true);
    });
  });

  describe("Platform Admin Routes (/api/v1/admin/*)", () => {
    it("returns 401 when unauthenticated", async () => {
      const response = await request(app).get("/api/v1/admin/stats");
      expect(response.status).toBe(401);
    });

    it("returns 403 when non-admin user accesses admin stats", async () => {
      vi.mocked(prisma.user.findFirst).mockResolvedValue(null);

      const token = signTestToken(
        "00000000-0000-4000-8000-000000000010",
        "owner@example.com"
      );

      const response = await request(app)
        .get("/api/v1/admin/stats")
        .set("Cookie", `accessToken=${token}`);

      expect(response.status).toBe(403);
      expect(response.body.message).toBe(
        "Platform administrator permission required"
      );
    });

    it("returns 200 when active PLATFORM_ADMIN accesses admin stats", async () => {
      vi.mocked(prisma.user.findFirst).mockResolvedValue({
        id: "00000000-0000-4000-8000-000000000001",
      } as never);
      vi.mocked(prisma.organization.count).mockResolvedValue(3);
      vi.mocked(prisma.user.count).mockResolvedValue(10);
      vi.mocked(prisma.invitation.count).mockResolvedValue(2);

      const token = signTestToken(
        "00000000-0000-4000-8000-000000000001",
        "admin@example.com"
      );

      const response = await request(app)
        .get("/api/v1/admin/stats")
        .set("Cookie", `accessToken=${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.totalUsers).toBe(10);
    });

    it("returns 400 when organization UUID is invalid on status update", async () => {
      vi.mocked(prisma.user.findFirst).mockResolvedValue({
        id: "00000000-0000-4000-8000-000000000001",
      } as never);

      const token = signTestToken(
        "00000000-0000-4000-8000-000000000001",
        "admin@example.com"
      );

      const response = await request(app)
        .patch("/api/v1/admin/organizations/not-a-uuid/status")
        .set("Cookie", `accessToken=${token}`)
        .send({ status: "SUSPENDED" });

      expect(response.status).toBe(400);
    });
  });

  describe("Organization Invitations Management (/api/v1/organizations/:organizationId/invitations)", () => {
    const orgId = "00000000-0000-4000-8000-000000000099";

    it("returns 403 when a non-owner tries to list organization invitations", async () => {
      vi.mocked(prisma.organizationMembership.findFirst).mockResolvedValue(null);

      const token = signTestToken(
        "00000000-0000-4000-8000-000000000022",
        "member@example.com"
      );

      const response = await request(app)
        .get(`/api/v1/organizations/${orgId}/invitations`)
        .set("Cookie", `accessToken=${token}`);

      expect(response.status).toBe(403);
    });

    it("returns 200 when active ORG_OWNER lists organization invitations", async () => {
      vi.mocked(prisma.organizationMembership.findFirst).mockResolvedValue({
        id: "mem-1",
      } as never);
      vi.mocked(prisma.invitation.findMany).mockResolvedValue([] as never);
      vi.mocked(prisma.invitation.count).mockResolvedValue(0);

      const token = signTestToken(
        "00000000-0000-4000-8000-000000000021",
        "owner@example.com"
      );

      const response = await request(app)
        .get(`/api/v1/organizations/${orgId}/invitations`)
        .set("Cookie", `accessToken=${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual([]);
    });
  });
});
