import { describe, expect, it, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

const mockTx = {
  project: {
    create: vi.fn(),
  },
  projectMember: {
    create: vi.fn(),
  },
};

vi.mock("../lib/prisma.js", () => ({
  default: {
    $transaction: vi.fn(async (cb: (tx: typeof mockTx) => Promise<unknown>) =>
      cb(mockTx)
    ),
    organizationMembership: {
      findFirst: vi.fn(),
    },
    team: {
      findFirst: vi.fn(),
    },
    project: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      count: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    projectMember: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
    },
    milestone: {
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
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
const otherMembershipId = "00000000-0000-4000-8000-000000000031";
const projectId = "00000000-0000-4000-8000-000000000050";
const milestoneId = "00000000-0000-4000-8000-000000000060";

const sampleProject = {
  id: projectId,
  organizationId: orgId,
  teamId: null,
  name: "WorkSphere Core",
  description: "Main SaaS build",
  status: "ACTIVE",
  archivedAt: null,
  createdById: userId,
  createdAt: new Date(),
  updatedAt: new Date(),
  team: null,
  createdBy: { id: userId, name: "PM", email: "pm@acme.com" },
  members: [
    {
      id: "pm-row-1",
      membershipId,
      projectRole: "LEAD",
      addedAt: new Date(),
      membership: {
        id: membershipId,
        role: "PROJECT_MANAGER",
        status: "ACTIVE",
        user: { id: userId, name: "PM", email: "pm@acme.com" },
      },
    },
  ],
  milestones: [],
};

describe("Step 2b: Projects, Project Members & Milestones APIs", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Projects CRUD & RBAC", () => {
    it("returns 403 when MEMBER or AUDITOR tries to create a project", async () => {
      vi.mocked(prisma.organizationMembership.findFirst).mockResolvedValue(null);

      const response = await request(app)
        .post(`/api/v1/organizations/${orgId}/projects`)
        .set("Cookie", `accessToken=${signToken(userId, "member@acme.com")}`)
        .send({ name: "Unauthorized Project" });

      expect(response.status).toBe(403);
    });

    it("returns 409 when creating a project with duplicate name in org", async () => {
      vi.mocked(prisma.organizationMembership.findFirst)
        .mockResolvedValueOnce({ id: membershipId } as never)
        .mockResolvedValueOnce({
          id: membershipId,
          role: "PROJECT_MANAGER",
        } as never);
      vi.mocked(prisma.project.findFirst).mockResolvedValue({
        id: projectId,
      } as never);

      const response = await request(app)
        .post(`/api/v1/organizations/${orgId}/projects`)
        .set("Cookie", `accessToken=${signToken(userId, "pm@acme.com")}`)
        .send({ name: "WorkSphere Core" });

      expect(response.status).toBe(409);
      expect(response.body.message).toBe(
        "A project with this name already exists in this organization"
      );
    });

    it("returns 201 and auto-assigns creator as LEAD project member", async () => {
      vi.mocked(prisma.organizationMembership.findFirst)
        .mockResolvedValueOnce({ id: membershipId } as never)
        .mockResolvedValueOnce({
          id: membershipId,
          role: "PROJECT_MANAGER",
        } as never);
      vi.mocked(prisma.project.findFirst)
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(sampleProject as never);
      mockTx.project.create.mockResolvedValue({ id: projectId });
      mockTx.projectMember.create.mockResolvedValue({ id: "pm-row-1" });

      const response = await request(app)
        .post(`/api/v1/organizations/${orgId}/projects`)
        .set("Cookie", `accessToken=${signToken(userId, "pm@acme.com")}`)
        .send({ name: "WorkSphere Core", description: "Main SaaS build" });

      expect(response.status).toBe(201);
      expect(response.body.data.name).toBe("WorkSphere Core");
      expect(mockTx.projectMember.create).toHaveBeenCalledWith({
        data: {
          organizationId: orgId,
          projectId,
          membershipId,
          projectRole: "LEAD",
        },
      });
    });

    it("returns 403 when a MEMBER views a project they are not assigned to", async () => {
      vi.mocked(prisma.organizationMembership.findFirst)
        .mockResolvedValueOnce({ id: otherMembershipId } as never)
        .mockResolvedValueOnce({
          id: otherMembershipId,
          role: "MEMBER",
        } as never);
      vi.mocked(prisma.project.findFirst).mockResolvedValue(
        sampleProject as never
      );

      const response = await request(app)
        .get(`/api/v1/organizations/${orgId}/projects/${projectId}`)
        .set("Cookie", `accessToken=${signToken(userId, "other@acme.com")}`);

      expect(response.status).toBe(403);
      expect(response.body.message).toBe(
        "You are not assigned as a member of this project"
      );
    });

    it("returns 403 when PROJECT_MANAGER tries to permanently delete a project", async () => {
      vi.mocked(prisma.organizationMembership.findFirst).mockResolvedValue(null);

      const response = await request(app)
        .delete(`/api/v1/organizations/${orgId}/projects/${projectId}`)
        .set("Cookie", `accessToken=${signToken(userId, "pm@acme.com")}`);

      expect(response.status).toBe(403);
    });

    it("returns 404 for cross-tenant projectId", async () => {
      vi.mocked(prisma.organizationMembership.findFirst)
        .mockResolvedValueOnce({ id: membershipId } as never)
        .mockResolvedValueOnce({
          id: membershipId,
          role: "ORG_OWNER",
        } as never);
      vi.mocked(prisma.project.findFirst).mockResolvedValue(null);

      const response = await request(app)
        .get(`/api/v1/organizations/${orgId}/projects/${projectId}`)
        .set("Cookie", `accessToken=${signToken(userId, "owner@acme.com")}`);

      expect(response.status).toBe(404);
    });
  });

  describe("Project Members & Milestones", () => {
    it("returns 400 when adding a membershipId outside the organization to a project", async () => {
      vi.mocked(prisma.organizationMembership.findFirst)
        .mockResolvedValueOnce({ id: membershipId } as never)
        .mockResolvedValueOnce({
          id: membershipId,
          role: "ORG_OWNER",
        } as never)
        .mockResolvedValueOnce(null);
      vi.mocked(prisma.project.findFirst).mockResolvedValue(
        sampleProject as never
      );

      const response = await request(app)
        .post(`/api/v1/organizations/${orgId}/projects/${projectId}/members`)
        .set("Cookie", `accessToken=${signToken(userId, "owner@acme.com")}`)
        .send({ membershipId: otherMembershipId, projectRole: "CONTRIBUTOR" });

      expect(response.status).toBe(400);
    });

    it("returns 201 when PM/Owner creates a milestone inside their project", async () => {
      vi.mocked(prisma.organizationMembership.findFirst)
        .mockResolvedValueOnce({ id: membershipId } as never)
        .mockResolvedValueOnce({
          id: membershipId,
          role: "PROJECT_MANAGER",
        } as never);
      vi.mocked(prisma.project.findFirst).mockResolvedValue(
        sampleProject as never
      );
      vi.mocked(prisma.milestone.create).mockResolvedValue({
        id: milestoneId,
        organizationId: orgId,
        projectId,
        title: "Phase 1 Release",
        description: "Auth + Projects",
        dueDate: null,
        status: "OPEN",
        createdAt: new Date(),
        updatedAt: new Date(),
      } as never);

      const response = await request(app)
        .post(`/api/v1/organizations/${orgId}/projects/${projectId}/milestones`)
        .set("Cookie", `accessToken=${signToken(userId, "pm@acme.com")}`)
        .send({ title: "Phase 1 Release", description: "Auth + Projects" });

      expect(response.status).toBe(201);
      expect(response.body.data.title).toBe("Phase 1 Release");
    });

    it("returns 403 when AUDITOR tries to create a milestone", async () => {
      vi.mocked(prisma.organizationMembership.findFirst).mockResolvedValue(null);

      const response = await request(app)
        .post(`/api/v1/organizations/${orgId}/projects/${projectId}/milestones`)
        .set("Cookie", `accessToken=${signToken(userId, "auditor@acme.com")}`)
        .send({ title: "Unauthorized Milestone" });

      expect(response.status).toBe(403);
    });
  });
});
