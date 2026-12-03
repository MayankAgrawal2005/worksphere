import { describe, expect, it, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

const mockTx = {
  organizationMembership: {
    findFirst: vi.fn(),
    count: vi.fn(),
    update: vi.fn(),
  },
  teamMember: {
    deleteMany: vi.fn(),
  },
};

vi.mock("../lib/prisma.js", () => ({
  default: {
    $transaction: vi.fn(async (cb: (tx: typeof mockTx) => Promise<unknown>) =>
      cb(mockTx)
    ),
    organization: {
      findUnique: vi.fn(),
    },
    organizationMembership: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
    },
    invitation: {
      count: vi.fn(),
    },
    project: {
      count: vi.fn().mockResolvedValue(0),
    },
    task: {
      count: vi.fn().mockResolvedValue(0),
    },
    team: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    teamMember: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
      deleteMany: vi.fn(),
    },
  },
}));

import prisma from "../lib/prisma.js";
import app from "../app.js";

const signToken = (userId: string, email: string) =>
  jwt.sign({ userId, email }, env.JWT_SECRET, { expiresIn: "5m" });

const orgId = "00000000-0000-4000-8000-000000000010";
const userId = "00000000-0000-4000-8000-000000000020";
const membershipId = "00000000-0000-4000-8000-000000000030";
const teamId = "00000000-0000-4000-8000-000000000040";

describe("Step 2a: Organization Members, Overview & Teams APIs", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("GET /api/v1/organizations/:organizationId/overview", () => {
    it("returns 401 when unauthenticated", async () => {
      const response = await request(app).get(
        `/api/v1/organizations/${orgId}/overview`
      );
      expect(response.status).toBe(401);
    });

    it("returns 200 with live counts for an active org member", async () => {
      vi.mocked(prisma.organizationMembership.findFirst).mockResolvedValue({
        id: "auth-mem-1",
      } as never);
      vi.mocked(prisma.organization.findUnique).mockResolvedValue({
        id: orgId,
        name: "Acme Corp",
        status: "ACTIVE",
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      } as never);
      vi.mocked(prisma.organizationMembership.count).mockResolvedValue(5);
      vi.mocked(prisma.team.count).mockResolvedValue(2);
      vi.mocked(prisma.invitation.count).mockResolvedValue(1);

      const response = await request(app)
        .get(`/api/v1/organizations/${orgId}/overview`)
        .set("Cookie", `accessToken=${signToken(userId, "owner@acme.com")}`);

      expect(response.status).toBe(200);
      expect(response.body.data.totalMembers).toBe(5);
      expect(response.body.data.activeTeams).toBe(2);
      expect(response.body.data.pendingInvitations).toBe(1);
    });
  });

  describe("Organization Members Management", () => {
    it("returns 403 when non-owner tries to update a member role", async () => {
      vi.mocked(prisma.organizationMembership.findFirst).mockResolvedValue(null);

      const response = await request(app)
        .patch(`/api/v1/organizations/${orgId}/members/${membershipId}/role`)
        .set("Cookie", `accessToken=${signToken(userId, "pm@acme.com")}`)
        .send({ role: "AUDITOR" });

      expect(response.status).toBe(403);
    });

    it("returns 400 when trying to demote the last active ORG_OWNER", async () => {
      const otherOwnerId = "00000000-0000-4000-8000-000000000091";
      vi.mocked(prisma.organizationMembership.findFirst).mockResolvedValue({
        id: "owner-mem-1",
      } as never);
      mockTx.organizationMembership.findFirst.mockResolvedValue({
        id: membershipId,
        userId: otherOwnerId,
        organizationId: orgId,
        role: "ORG_OWNER",
        status: "ACTIVE",
        joinedAt: new Date(),
        user: { id: otherOwnerId, name: "Owner", email: "owner2@acme.com" },
      });
      mockTx.organizationMembership.count.mockResolvedValue(1);

      const response = await request(app)
        .patch(`/api/v1/organizations/${orgId}/members/${membershipId}/role`)
        .set("Cookie", `accessToken=${signToken(userId, "owner@acme.com")}`)
        .send({ role: "MEMBER" });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe(
        "Organization must have at least one active owner"
      );
    });

    it("returns 400 when owner tries to suspend or remove themselves", async () => {
      vi.mocked(prisma.organizationMembership.findFirst).mockResolvedValue({
        id: "owner-mem-1",
      } as never);
      mockTx.organizationMembership.findFirst.mockResolvedValue({
        id: membershipId,
        userId,
        organizationId: orgId,
        role: "ORG_OWNER",
        status: "ACTIVE",
        joinedAt: new Date(),
        user: { id: userId, name: "Owner", email: "owner@acme.com" },
      });

      const response = await request(app)
        .delete(`/api/v1/organizations/${orgId}/members/${membershipId}`)
        .set("Cookie", `accessToken=${signToken(userId, "owner@acme.com")}`);

      expect(response.status).toBe(400);
      expect(response.body.message).toBe(
        "You cannot suspend or remove your own account"
      );
    });

    it("returns 404 for cross-tenant membershipId", async () => {
      vi.mocked(prisma.organizationMembership.findFirst).mockResolvedValue({
        id: "owner-mem-1",
      } as never);
      mockTx.organizationMembership.findFirst.mockResolvedValue(null);

      const response = await request(app)
        .patch(`/api/v1/organizations/${orgId}/members/${membershipId}/role`)
        .set("Cookie", `accessToken=${signToken(userId, "owner@acme.com")}`)
        .send({ role: "PROJECT_MANAGER" });

      expect(response.status).toBe(404);
      expect(response.body.message).toBe("Organization member not found");
    });

    it("returns 200 and cleans up team memberships when removing a normal member", async () => {
      vi.mocked(prisma.organizationMembership.findFirst).mockResolvedValue({
        id: "owner-mem-1",
      } as never);
      mockTx.organizationMembership.findFirst.mockResolvedValue({
        id: membershipId,
        userId: "00000000-0000-4000-8000-000000000099",
        organizationId: orgId,
        role: "MEMBER",
        status: "ACTIVE",
        joinedAt: new Date(),
        user: {
          id: "00000000-0000-4000-8000-000000000099",
          name: "Jane Member",
          email: "jane@acme.com",
        },
      });
      mockTx.organizationMembership.update.mockResolvedValue({
        id: membershipId,
        userId: "00000000-0000-4000-8000-000000000099",
        organizationId: orgId,
        role: "MEMBER",
        status: "REMOVED",
        joinedAt: new Date(),
        user: { name: "Jane Member", email: "jane@acme.com" },
      });

      const response = await request(app)
        .delete(`/api/v1/organizations/${orgId}/members/${membershipId}`)
        .set("Cookie", `accessToken=${signToken(userId, "owner@acme.com")}`);

      expect(response.status).toBe(200);
      expect(mockTx.teamMember.deleteMany).toHaveBeenCalledWith({
        where: { organizationId: orgId, membershipId },
      });
    });
  });

  describe("Teams & Team Members Management", () => {
    it("returns 403 when MEMBER or AUDITOR tries to create a team", async () => {
      vi.mocked(prisma.organizationMembership.findFirst).mockResolvedValue(null);

      const response = await request(app)
        .post(`/api/v1/organizations/${orgId}/teams`)
        .set("Cookie", `accessToken=${signToken(userId, "member@acme.com")}`)
        .send({ name: "Platform Team" });

      expect(response.status).toBe(403);
    });

    it("returns 409 when creating a duplicate team name in the same organization", async () => {
      vi.mocked(prisma.organizationMembership.findFirst).mockResolvedValue({
        id: "auth-mem-1",
      } as never);
      vi.mocked(prisma.team.findFirst).mockResolvedValue({ id: teamId } as never);

      const response = await request(app)
        .post(`/api/v1/organizations/${orgId}/teams`)
        .set("Cookie", `accessToken=${signToken(userId, "owner@acme.com")}`)
        .send({ name: "Engineering" });

      expect(response.status).toBe(409);
      expect(response.body.message).toBe(
        "A team with this name already exists in this organization"
      );
    });

    it("returns 201 when ORG_OWNER creates a valid team", async () => {
      vi.mocked(prisma.organizationMembership.findFirst).mockResolvedValue({
        id: "auth-mem-1",
      } as never);
      vi.mocked(prisma.team.findFirst)
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({
          id: teamId,
          organizationId: orgId,
          name: "Engineering",
          description: "Core product builders",
          createdById: userId,
          createdAt: new Date(),
          updatedAt: new Date(),
          createdBy: { id: userId, name: "Owner", email: "owner@acme.com" },
          members: [],
        } as never);
      vi.mocked(prisma.team.create).mockResolvedValue({ id: teamId } as never);

      const response = await request(app)
        .post(`/api/v1/organizations/${orgId}/teams`)
        .set("Cookie", `accessToken=${signToken(userId, "owner@acme.com")}`)
        .send({ name: "Engineering", description: "Core product builders" });

      expect(response.status).toBe(201);
      expect(response.body.data.name).toBe("Engineering");
    });

    it("returns 403 when non-owner tries to delete a team", async () => {
      vi.mocked(prisma.organizationMembership.findFirst).mockResolvedValue(null);

      const response = await request(app)
        .delete(`/api/v1/organizations/${orgId}/teams/${teamId}`)
        .set("Cookie", `accessToken=${signToken(userId, "pm@acme.com")}`);

      expect(response.status).toBe(403);
    });

    it("returns 400 when adding a membershipId that does not belong to the organization", async () => {
      vi.mocked(prisma.organizationMembership.findFirst)
        .mockResolvedValueOnce({ id: "auth-mem-1" } as never)
        .mockResolvedValueOnce(null);
      vi.mocked(prisma.team.findFirst).mockResolvedValue({
        id: teamId,
        organizationId: orgId,
        name: "Engineering",
        description: null,
        createdById: userId,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: { id: userId, name: "Owner", email: "owner@acme.com" },
        members: [],
      } as never);

      const response = await request(app)
        .post(`/api/v1/organizations/${orgId}/teams/${teamId}/members`)
        .set("Cookie", `accessToken=${signToken(userId, "owner@acme.com")}`)
        .send({ membershipId });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe(
        "User must be an active member of this organization to join the team"
      );
    });

    it("returns 201 when adding an active org member to the team", async () => {
      vi.mocked(prisma.organizationMembership.findFirst)
        .mockResolvedValueOnce({ id: "auth-mem-1" } as never)
        .mockResolvedValueOnce({
          id: membershipId,
          role: "MEMBER",
          user: { id: "u-2", name: "Bob", email: "bob@acme.com" },
        } as never);
      vi.mocked(prisma.team.findFirst).mockResolvedValue({
        id: teamId,
        organizationId: orgId,
        name: "Engineering",
        description: null,
        createdById: userId,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: { id: userId, name: "Owner", email: "owner@acme.com" },
        members: [],
      } as never);
      vi.mocked(prisma.teamMember.findUnique).mockResolvedValue(null);
      vi.mocked(prisma.teamMember.create).mockResolvedValue({
        id: "tm-1",
      } as never);

      const response = await request(app)
        .post(`/api/v1/organizations/${orgId}/teams/${teamId}/members`)
        .set("Cookie", `accessToken=${signToken(userId, "owner@acme.com")}`)
        .send({ membershipId });

      expect(response.status).toBe(201);
    });
  });
});
