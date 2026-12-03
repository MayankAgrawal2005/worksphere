import { describe, expect, it, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

const mockTx = {
  task: {
    create: vi.fn(),
    updateMany: vi.fn(),
    findFirst: vi.fn(),
    delete: vi.fn(),
  },
  subtask: {
    create: vi.fn(),
    update: vi.fn(),
  },
  taskComment: {
    create: vi.fn(),
  },
  taskAttachment: {
    create: vi.fn(),
  },
  activityLog: {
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
    project: {
      findFirst: vi.fn(),
    },
    projectMember: {
      findFirst: vi.fn(),
    },
    milestone: {
      findFirst: vi.fn(),
    },
    task: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      count: vi.fn(),
    },
    subtask: {
      findFirst: vi.fn(),
      delete: vi.fn(),
    },
    taskComment: {
      findFirst: vi.fn(),
      delete: vi.fn(),
    },
    taskAttachment: {
      findFirst: vi.fn(),
      delete: vi.fn(),
    },
    activityLog: {
      findMany: vi.fn(),
      count: vi.fn(),
    },
  },
}));

import prisma from "../lib/prisma.js";
import app from "../app.js";

const signToken = (userId: string, email: string) =>
  jwt.sign({ userId, email }, env.JWT_SECRET, { expiresIn: "5m" });

const orgId = "00000000-0000-4000-8000-000000000010";
const userId = "00000000-0000-4000-8000-000000000020";
const managerMemId = "00000000-0000-4000-8000-000000000030";
const memberMemId = "00000000-0000-4000-8000-000000000031";
const otherMemberMemId = "00000000-0000-4000-8000-000000000032";
const auditorMemId = "00000000-0000-4000-8000-000000000033";
const projectId = "00000000-0000-4000-8000-000000000050";
const taskId = "00000000-0000-4000-8000-000000000070";
const subtaskId = "00000000-0000-4000-8000-000000000080";
const commentId = "00000000-0000-4000-8000-000000000090";

const sampleProject = {
  id: projectId,
  organizationId: orgId,
  teamId: null,
  name: "Core Build",
  description: null,
  status: "ACTIVE",
  archivedAt: null,
  createdById: userId,
  createdAt: new Date(),
  updatedAt: new Date(),
  team: null,
  createdBy: { id: userId, name: "PM", email: "pm@acme.com" },
  members: [
    {
      id: "pm-1",
      membershipId: managerMemId,
      projectRole: "LEAD",
      addedAt: new Date(),
      membership: {
        id: managerMemId,
        role: "PROJECT_MANAGER",
        status: "ACTIVE",
        user: { id: userId, name: "PM", email: "pm@acme.com" },
      },
    },
  ],
  milestones: [],
};

const sampleTask = {
  id: taskId,
  organizationId: orgId,
  projectId,
  milestoneId: null,
  title: "Implement RBAC",
  description: "Enforce server guards",
  status: "TODO",
  priority: "HIGH",
  assigneeMembershipId: memberMemId,
  createdById: userId,
  dueDate: null,
  version: 1,
  createdAt: new Date(),
  updatedAt: new Date(),
  project: { id: projectId, name: "Core Build" },
  milestone: null,
  assignee: {
    id: memberMemId,
    role: "MEMBER",
    status: "ACTIVE",
    user: { id: "u-mem", name: "Member", email: "member@acme.com" },
  },
  createdBy: { id: userId, name: "PM", email: "pm@acme.com" },
  subtasks: [],
  comments: [],
  attachments: [],
};

describe("Step 2c: Tasks, Concurrency, Subtasks, Comments & Activity APIs", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Task Creation & Assignee Validation", () => {
    it("returns 403 when MEMBER or AUDITOR tries to create a task", async () => {
      vi.mocked(prisma.organizationMembership.findFirst).mockResolvedValue(null);

      const response = await request(app)
        .post(`/api/v1/organizations/${orgId}/projects/${projectId}/tasks`)
        .set("Cookie", `accessToken=${signToken(userId, "member@acme.com")}`)
        .send({ title: "New Task" });

      expect(response.status).toBe(403);
    });

    it("returns 400 when trying to assign a task to an AUDITOR", async () => {
      vi.mocked(prisma.organizationMembership.findFirst)
        .mockResolvedValueOnce({ id: managerMemId } as never)
        .mockResolvedValueOnce({
          id: managerMemId,
          role: "PROJECT_MANAGER",
        } as never);
      vi.mocked(prisma.project.findFirst).mockResolvedValue(
        sampleProject as never
      );
      vi.mocked(prisma.projectMember.findFirst).mockResolvedValue({
        id: "pm-auditor",
        membershipId: auditorMemId,
        projectRole: "VIEWER",
        membership: { role: "AUDITOR" },
      } as never);

      const response = await request(app)
        .post(`/api/v1/organizations/${orgId}/projects/${projectId}/tasks`)
        .set("Cookie", `accessToken=${signToken(userId, "pm@acme.com")}`)
        .send({
          title: "Review Security",
          assigneeMembershipId: auditorMemId,
        });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe(
        "Read-only auditors cannot be assigned tasks"
      );
    });

    it("returns 201 and logs activity when PM creates a valid task", async () => {
      vi.mocked(prisma.organizationMembership.findFirst)
        .mockResolvedValueOnce({ id: managerMemId } as never)
        .mockResolvedValueOnce({
          id: managerMemId,
          role: "PROJECT_MANAGER",
        } as never);
      vi.mocked(prisma.project.findFirst).mockResolvedValue(
        sampleProject as never
      );
      vi.mocked(prisma.projectMember.findFirst).mockResolvedValue({
        id: "pm-mem",
        membershipId: memberMemId,
        projectRole: "CONTRIBUTOR",
        membership: { role: "MEMBER" },
      } as never);
      mockTx.task.create.mockResolvedValue({ id: taskId });
      vi.mocked(prisma.task.findFirst).mockResolvedValue(sampleTask as never);

      const response = await request(app)
        .post(`/api/v1/organizations/${orgId}/projects/${projectId}/tasks`)
        .set("Cookie", `accessToken=${signToken(userId, "pm@acme.com")}`)
        .send({
          title: "Implement RBAC",
          priority: "HIGH",
          assigneeMembershipId: memberMemId,
        });

      expect(response.status).toBe(201);
      expect(mockTx.activityLog.create).toHaveBeenCalled();
    });
  });

  describe("Task Optimistic Concurrency & Member Boundaries", () => {
    it("returns 409 Conflict when updating a task with a stale version", async () => {
      vi.mocked(prisma.organizationMembership.findFirst)
        .mockResolvedValueOnce({ id: managerMemId } as never)
        .mockResolvedValueOnce({
          id: managerMemId,
          role: "PROJECT_MANAGER",
        } as never);
      vi.mocked(prisma.task.findFirst).mockResolvedValue({
        ...sampleTask,
        version: 2,
      } as never);
      vi.mocked(prisma.projectMember.findFirst).mockResolvedValue({
        id: "pm-1",
      } as never);
      mockTx.task.updateMany.mockResolvedValue({ count: 0 });
      mockTx.task.findFirst.mockResolvedValue({
        ...sampleTask,
        version: 2,
      });

      const response = await request(app)
        .patch(`/api/v1/organizations/${orgId}/tasks/${taskId}`)
        .set("Cookie", `accessToken=${signToken(userId, "pm@acme.com")}`)
        .send({ version: 1, status: "DONE" });

      expect(response.status).toBe(409);
      expect(response.body.errors.currentTask.version).toBe(2);
    });

    it("returns 403 when MEMBER tries to update a task assigned to someone else", async () => {
      vi.mocked(prisma.organizationMembership.findFirst)
        .mockResolvedValueOnce({ id: otherMemberMemId } as never)
        .mockResolvedValueOnce({
          id: otherMemberMemId,
          role: "MEMBER",
        } as never);
      vi.mocked(prisma.task.findFirst).mockResolvedValue(sampleTask as never);
      vi.mocked(prisma.projectMember.findFirst).mockResolvedValue({
        id: "pm-other",
      } as never);

      const response = await request(app)
        .patch(`/api/v1/organizations/${orgId}/tasks/${taskId}`)
        .set("Cookie", `accessToken=${signToken(userId, "other@acme.com")}`)
        .send({ version: 1, status: "IN_PROGRESS" });

      expect(response.status).toBe(403);
      expect(response.body.message).toBe(
        "You can only update tasks assigned to you"
      );
    });

    it("returns 403 when assigned MEMBER tries to change task priority", async () => {
      vi.mocked(prisma.organizationMembership.findFirst)
        .mockResolvedValueOnce({ id: memberMemId } as never)
        .mockResolvedValueOnce({
          id: memberMemId,
          role: "MEMBER",
        } as never);
      vi.mocked(prisma.task.findFirst).mockResolvedValue(sampleTask as never);
      vi.mocked(prisma.projectMember.findFirst).mockResolvedValue({
        id: "pm-mem",
      } as never);

      const response = await request(app)
        .patch(`/api/v1/organizations/${orgId}/tasks/${taskId}`)
        .set("Cookie", `accessToken=${signToken(userId, "member@acme.com")}`)
        .send({ version: 1, priority: "URGENT" });

      expect(response.status).toBe(403);
      expect(response.body.message).toBe(
        "Members can only update the status of their assigned tasks"
      );
    });

    it("returns 200 when assigned MEMBER updates their task status with current version", async () => {
      vi.mocked(prisma.organizationMembership.findFirst)
        .mockResolvedValueOnce({ id: memberMemId } as never)
        .mockResolvedValueOnce({
          id: memberMemId,
          role: "MEMBER",
        } as never);
      vi.mocked(prisma.task.findFirst).mockResolvedValue(sampleTask as never);
      vi.mocked(prisma.projectMember.findFirst).mockResolvedValue({
        id: "pm-mem",
      } as never);
      mockTx.task.updateMany.mockResolvedValue({ count: 1 });
      mockTx.task.findFirst.mockResolvedValue({
        ...sampleTask,
        status: "IN_PROGRESS",
        version: 2,
      });

      const response = await request(app)
        .patch(`/api/v1/organizations/${orgId}/tasks/${taskId}`)
        .set("Cookie", `accessToken=${signToken(userId, "member@acme.com")}`)
        .send({ version: 1, status: "IN_PROGRESS" });

      expect(response.status).toBe(200);
      expect(response.body.data.status).toBe("IN_PROGRESS");
      expect(response.body.data.version).toBe(2);
    });
  });

  describe("Subtasks, Comments & Attachments", () => {
    it("returns 200 when assigned MEMBER toggles a subtask on their task", async () => {
      vi.mocked(prisma.organizationMembership.findFirst)
        .mockResolvedValueOnce({ id: memberMemId } as never)
        .mockResolvedValueOnce({
          id: memberMemId,
          role: "MEMBER",
        } as never);
      vi.mocked(prisma.task.findFirst).mockResolvedValue(sampleTask as never);
      vi.mocked(prisma.projectMember.findFirst).mockResolvedValue({
        id: "pm-mem",
      } as never);
      vi.mocked(prisma.subtask.findFirst).mockResolvedValue({
        id: subtaskId,
        taskId,
        organizationId: orgId,
        title: "Write middleware",
        isCompleted: false,
      } as never);
      mockTx.subtask.update.mockResolvedValue({
        id: subtaskId,
        taskId,
        title: "Write middleware",
        isCompleted: true,
      });

      const response = await request(app)
        .patch(
          `/api/v1/organizations/${orgId}/tasks/${taskId}/subtasks/${subtaskId}`
        )
        .set("Cookie", `accessToken=${signToken(userId, "member@acme.com")}`)
        .send({ isCompleted: true });

      expect(response.status).toBe(200);
      expect(response.body.data.isCompleted).toBe(true);
    });

    it("returns 403 when AUDITOR tries to post a comment", async () => {
      vi.mocked(prisma.organizationMembership.findFirst).mockResolvedValue(null);

      const response = await request(app)
        .post(`/api/v1/organizations/${orgId}/tasks/${taskId}/comments`)
        .set("Cookie", `accessToken=${signToken(userId, "auditor@acme.com")}`)
        .send({ body: "Audit note" });

      expect(response.status).toBe(403);
    });

    it("returns 403 when MEMBER tries to delete another member's comment", async () => {
      vi.mocked(prisma.organizationMembership.findFirst)
        .mockResolvedValueOnce({ id: otherMemberMemId } as never)
        .mockResolvedValueOnce({
          id: otherMemberMemId,
          role: "MEMBER",
        } as never);
      vi.mocked(prisma.task.findFirst).mockResolvedValue(sampleTask as never);
      vi.mocked(prisma.projectMember.findFirst).mockResolvedValue({
        id: "pm-other",
      } as never);
      vi.mocked(prisma.taskComment.findFirst).mockResolvedValue({
        id: commentId,
        taskId,
        organizationId: orgId,
        authorMembershipId: memberMemId,
        body: "Working on it",
      } as never);

      const response = await request(app)
        .delete(
          `/api/v1/organizations/${orgId}/tasks/${taskId}/comments/${commentId}`
        )
        .set("Cookie", `accessToken=${signToken(userId, "other@acme.com")}`);

      expect(response.status).toBe(403);
      expect(response.body.message).toBe(
        "You can only delete your own comments"
      );
    });

    it("returns 400 when uploading an unsupported attachment MIME type", async () => {
      vi.mocked(prisma.organizationMembership.findFirst).mockResolvedValue({
        id: memberMemId,
      } as never);

      const response = await request(app)
        .post(`/api/v1/organizations/${orgId}/tasks/${taskId}/attachments`)
        .set("Cookie", `accessToken=${signToken(userId, "member@acme.com")}`)
        .send({
          fileName: "malware.exe",
          mimeType: "application/x-msdownload",
          contentBase64: "AAAA",
        });

      expect(response.status).toBe(400);
    });
  });
});
